
from typing import Any

from apps.services.backend_client import (
    backend_client,
    BackendAPIError,
)


async def create_payment_order_tool(
    user_id: str,
    booking_id: str,
    idempotency_key: str,
) -> dict[str, Any]:
    """
    Create a Razorpay payment order for a pending booking.

    Express handles Razorpay and database operations.
    """

    if not user_id:
        raise ValueError("User ID is required")

    if not booking_id or not booking_id.strip():
        raise ValueError("Booking ID is required")

    if not idempotency_key or not idempotency_key.strip():
        raise ValueError("Idempotency key is required")

    try:
        result = await backend_client.create_payment_order(
            user_id=user_id,
            booking_id=booking_id.strip(),
            idempotency_key=idempotency_key.strip(),
        )

        return result

    except BackendAPIError:
        raise

    except Exception as error:
        raise RuntimeError(
            "Unable to create Razorpay payment order"
        ) from error
