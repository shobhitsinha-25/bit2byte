
from typing import Any

from apps.services.backend_client import (
    backend_client,
    BackendAPIError,
)


async def find_availability_tool(
    user_id: str,
    mentor_profile_id: str,
    topic_id: str | None = None,
    budget: float | None = None,
    preferred_date: str | None = None,
    limit: int = 10,
) -> dict[str, Any]:
    """
    Find available session slots for a selected mentor.

    The actual availability search is executed by Express.
    """

    if not user_id:
        raise ValueError("User ID is required")

    if not mentor_profile_id or not mentor_profile_id.strip():
        raise ValueError("Mentor profile ID is required")

    try:
        result = await backend_client.find_mentor_availability(
            user_id=user_id,
            mentor_profile_id=mentor_profile_id.strip(),
            topic_id=topic_id,
            budget=budget,
            preferred_date=preferred_date,
            limit=limit,
        )

        return result

    except BackendAPIError:
        raise

    except Exception as error:
        raise RuntimeError(
            "Unable to find mentor availability"
        ) from error
