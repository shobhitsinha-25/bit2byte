
from typing import Literal, TypedDict, Optional


IntentType = Literal[
    "FIND_MENTOR",
    "FIND_AVAILABILITY",
    "CREATE_BOOKING",
    "GENERAL_QUERY",
    "UNKNOWN",
]

SelectionType = Optional[Literal["MENTOR", "AVAILABILITY"]]


class MentorRecommendation(TypedDict, total=False):
    mentorProfileId: str
    name: str
    headline: Optional[str]
    expertise: list[str]


class AvailableSlot(TypedDict, total=False):
    availabilityId: str
    topic: str
    topicId: str
    startAt: str
    endAt: str
    sessionFee: float
    currency: str


class BookingPreferences(TypedDict, total=False):
    topic: Optional[str]
    topicIds: list[str]
    purpose: Optional[str]
    budget: Optional[float]
    preferredDate: Optional[str]
    preferredTime: Optional[str]
    timezone: Optional[str]


class PaymentDetails(TypedDict, total=False):
    paymentId: str
    orderId: str
    amount: float
    currency: str
    keyId: str


class BookingAgentState(TypedDict, total=False):
    userId: str
    conversationId: str

    messages: list[dict]

    intent: IntentType
    preferences: BookingPreferences

    recommendedMentors: list[MentorRecommendation]

    selectedMentorId: Optional[str]
    selectedTopicId: Optional[str]

    availableSlots: list[AvailableSlot]
    selectedAvailabilityId: Optional[str]

    awaitingSelection: SelectionType

    bookingId: Optional[str]
    paymentOrderId: Optional[str]
    paymentDetails: Optional[PaymentDetails]
    bookingStatus: Optional[str]

    requiresConfirmation: bool
    missingInformation: list[str]

    response: Optional[str]
    error: Optional[str]
