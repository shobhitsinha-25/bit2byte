
from typing import Any

from apps.services.backend_client import (
    backend_client,
    BackendAPIError,
)


async def find_mentors_tool(
    user_id: str,
    topic: str,
    budget: float | None = None,
    preferred_date: str | None = None,
    limit: int = 5,
) -> dict[str, Any]:
    """
    Find mentors matching the student's topic and budget.

    The actual database search is executed by the Express backend.
    """

    if not user_id:
        raise ValueError("User ID is required")

    if not topic or not topic.strip():
        raise ValueError("Topic is required")

    try:
        result = await backend_client.find_matching_mentors(
            user_id=user_id,
            topic=topic.strip(),
            budget=budget,
            preferred_date=preferred_date,
            limit=limit,
        )

        return result

    except BackendAPIError:
        raise

    except Exception as error:
        raise RuntimeError(
            "Unable to find matching mentors"
        ) from error
