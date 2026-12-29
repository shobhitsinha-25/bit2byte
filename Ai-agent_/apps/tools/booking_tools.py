
from typing import Any

from apps.services.backend_client import (
    backend_client,
    BackendAPIError,
)


async def create_pending_booking_tool(
    user_id: str,
    availability_id: str,
) -> dict[str, Any]:
    """
    Create a pending booking for the selected availability.

    The actual booking creation and database transaction
    are handled by the Express backend.
    """

    if not user_id:
        raise ValueError("User ID is required")

    if not availability_id or not availability_id.strip():
        raise ValueError("Availability ID is required")

    try:
        result = await backend_client.create_pending_booking(
            user_id=user_id,
            availability_id=availability_id.strip(),
        )

        return result

    except BackendAPIError:
        raise

    except Exception as error:
        raise RuntimeError(
            "Unable to create pending booking"
        ) from error
