
import logging
import secrets
from typing import Any

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel

from apps.config import settings
from apps.agent.graph import booking_graph

router = APIRouter()
logger = logging.getLogger(__name__)


class ChatRequest(BaseModel):
    userId: str
    conversationId: str
    message: str
    state: dict[str, Any]


def serialize_message(message: Any) -> dict[str, str]:
    """
    Convert LangChain messages into the format expected
    by the Express conversation service.
    """

    if isinstance(message, dict):
        message_type = message.get("type") or message.get("role")
        content = message.get("content", "")
    else:
        message_type = getattr(message, "type", "ai")
        content = getattr(message, "content", "")

    type_mapping = {
        "user": "human",
        "human": "human",
        "assistant": "ai",
        "ai": "ai",
        "system": "system",
    }

    return {
        "type": type_mapping.get(message_type, "ai"),
        "content": (
            content if isinstance(content, str) else str(content)
        ),
    }


@router.get("/health")
async def health_check():
    return {
        "success": True,
        "message": "Bit2Byte AI Agent is running",
        "service": settings.APP_NAME,
        "environment": settings.APP_ENV,
    }


@router.post("/chat")
async def chat(
    request: ChatRequest,
    x_agent_secret: str | None = Header(default=None),
):
    # 1. Authenticate the Express backend.
    if not settings.AGENT_SERVICE_SECRET:
        raise HTTPException(
            status_code=500,
            detail="Agent service authentication is not configured",
        )

    if (
        not x_agent_secret
        or not secrets.compare_digest(
            x_agent_secret,
            settings.AGENT_SERVICE_SECRET,
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Unauthorized agent request",
        )

    try:
        # 2. Prepare LangGraph input.
        # Trusted identity values from the Express request
        # override anything stored in the previous state.
        agent_input = {
            **request.state,
            "userId": request.userId,
            "conversationId": request.conversationId,
        }

        # 3. Run the existing LangGraph workflow.
        result = await booking_graph.ainvoke(agent_input)

        # 4. Convert messages into Express-compatible format.
        serializable_state = dict(result)

        serializable_state["messages"] = [
            serialize_message(message)
            for message in result.get("messages", [])
        ]

        return {
            "success": True,
            "data": {
                "state": serializable_state,
            },
        }

    except Exception:
        logger.exception("AI Agent execution failed")

        raise HTTPException(
            status_code=500,
            detail="AI Agent execution failed",
        )
