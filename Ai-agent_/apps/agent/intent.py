
from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, Field
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI

from apps.config import settings
from apps.agent.prompts import INTENT_EXTRACTION_PROMPT


# --------------------------------------------------
# PYDANTIC SCHEMA
# Equivalent to the TypeScript Zod schema
# --------------------------------------------------

class BookingIntent(BaseModel):
    intent: Literal[
        "FIND_MENTOR",
        "FIND_AVAILABILITY",
        "CREATE_BOOKING",
        "GENERAL_QUERY",
        "UNKNOWN",
    ]

    topic: str | None
    purpose: str | None
    budget: float | None = Field(gt=0)
    preferredDate: str | None
    preferredTime: str | None
    timezone: str | None

    requiresMoreInformation: bool
    missingInformation: list[str]


# --------------------------------------------------
# GEMINI MODEL
# --------------------------------------------------

if not settings.GOOGLE_API_KEY:
    raise RuntimeError("GOOGLE_API_KEY is not configured")


chat_model = ChatGoogleGenerativeAI(
    model=settings.GEMINI_MODEL,
    google_api_key=settings.GOOGLE_API_KEY
)

structured_intent_model = chat_model.with_structured_output(
    BookingIntent
)


# --------------------------------------------------
# INTENT EXTRACTION
# --------------------------------------------------

async def extract_booking_intent(
    message: str,
) -> BookingIntent:

    if not message or not message.strip():
        raise ValueError("Message cannot be empty")

    # Match the UTC date behavior of the TypeScript version
    current_date = datetime.now(timezone.utc).date().isoformat()

    system_prompt = f"""
{INTENT_EXTRACTION_PROMPT}

Current date: {current_date}
"""

    try:
        result = await structured_intent_model.ainvoke(
            [
                SystemMessage(content=system_prompt),
                HumanMessage(content=message),
            ]
        )

        # Validate Gemini output using Pydantic
        return BookingIntent.model_validate(result)

    except Exception as error:
        print(f"Gemini intent extraction failed: {error}")

        raise RuntimeError(
            "Unable to understand your request right now. "
            "Please try again."
        ) from error
