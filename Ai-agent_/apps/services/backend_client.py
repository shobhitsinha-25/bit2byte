
import httpx

from apps.config import settings


class BackendAPIError(Exception):
    """Raised when the Express backend returns an error."""


class BackendClient:

    def __init__(self):
        self.base_url = settings.BACKEND_API_URL.rstrip("/")
        self.secret = settings.AGENT_SERVICE_SECRET

        if not self.secret:
            raise ValueError(
                "AGENT_SERVICE_SECRET is not configured"
            )

    async def post(self, endpoint: str, payload: dict) -> dict:
        url = f"{self.base_url}{endpoint}"

        headers = {
            "x-agent-secret": self.secret,
            "Content-Type": "application/json",
        }

        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    url,
                    json=payload,
                    headers=headers,
                )

            response.raise_for_status()

            result = response.json()

            if not result.get("success", True):
                raise BackendAPIError(
                    result.get("message", "Backend request failed")
                )

            return result.get("data", result)

        except httpx.HTTPStatusError as error:
            raise BackendAPIError(
                f"Backend returned HTTP {error.response.status_code}"
            ) from error

        except httpx.RequestError as error:
            raise BackendAPIError(
                f"Could not connect to Express backend: {error}"
            ) from error

    # =====================================
    # MENTOR DISCOVERY
    # =====================================

    async def find_matching_mentors(
        self,
        user_id: str,
        topic: str,
        budget: float | None = None,
        preferred_date: str | None = None,
        limit: int = 5,
    ) -> dict:

        return await self.post(
            "/internal/ai-agent/mentors/search",
            {
                "userId": user_id,
                "topic": topic,
                "budget": budget,
                "preferredDate": preferred_date,
                "limit": limit,
            },
        )

    # =====================================
    # MENTOR AVAILABILITY
    # =====================================

    async def find_mentor_availability(
        self,
        user_id: str,
        mentor_profile_id: str,
        topic_id: str | None = None,
        budget: float | None = None,
        preferred_date: str | None = None,
        limit: int = 10,
    ) -> dict:

        return await self.post(
            "/internal/ai-agent/availability/search",
            {
                "userId": user_id,
                "mentorProfileId": mentor_profile_id,
                "topicId": topic_id,
                "budget": budget,
                "preferredDate": preferred_date,
                "limit": limit,
            },
        )

    # =====================================
    # CREATE PENDING BOOKING
    # =====================================

    async def create_pending_booking(
        self,
        user_id: str,
        availability_id: str,
    ) -> dict:

        return await self.post(
            "/internal/ai-agent/bookings",
            {
                "userId": user_id,
                "availabilityId": availability_id,
            },
        )

    # =====================================
    # CREATE PAYMENT ORDER
    # =====================================

    async def create_payment_order(
        self,
        user_id: str,
        booking_id: str,
        idempotency_key: str,
    ) -> dict:

        return await self.post(
            "/internal/ai-agent/payments/orders",
            {
                "userId": user_id,
                "bookingId": booking_id,
                "idempotencyKey": idempotency_key,
            },
        )


backend_client = BackendClient()
