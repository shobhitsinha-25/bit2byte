import logging

from datetime import datetime
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


from apps.agent.state import BookingAgentState
from apps.agent.intent import extract_booking_intent
from apps.services.backend_client import BackendAPIError

from apps.tools.mentor_tools import find_mentors_tool
from apps.tools.availability_tools import find_availability_tool
from apps.tools.booking_tools import create_pending_booking_tool
from apps.tools.payment_tools import create_payment_order_tool


# =====================================
# HELPER FUNCTIONS
# =====================================

def get_latest_message(state: BookingAgentState) -> str:
    messages = state.get("messages", [])

    if not messages:
        return ""

    latest = messages[-1]

    if isinstance(latest, dict):
        return str(latest.get("content", ""))

    return str(getattr(latest, "content", ""))


def format_datetime(
    date_value: str,
    timezone: str = "Asia/Kolkata",
) -> str:
    try:
        dt = datetime.fromisoformat(
            date_value.replace("Z", "+00:00")
        )

        try:
            tz = ZoneInfo(timezone)
        except ZoneInfoNotFoundError:
            tz = ZoneInfo("Asia/Kolkata")

        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=ZoneInfo("UTC"))

        return dt.astimezone(tz).strftime(
            "%d %b %Y, %I:%M %p"
        )

    except (ValueError, TypeError):
        return date_value


def get_topic_details(result: dict) -> tuple[str | None, str | None]:
    topic = result.get("topic")

    if isinstance(topic, dict):
        return topic.get("id"), topic.get("name")

    return (
        result.get("topicId"),
        topic if isinstance(topic, str) else None,
    )


# =====================================
# UNDERSTAND INTENT
# =====================================

async def understand_intent(
    state: BookingAgentState,
) -> dict:

    messages = state.get("messages", [])

    if not messages:
        return {
            "intent": "UNKNOWN",
            "response": "Please tell me what you'd like to learn.",
        }

    message_text = get_latest_message(state)

    # Preserve booking confirmation state.
    if state.get("requiresConfirmation"):
        if message_text.strip().lower() in {
            "yes", "y", "confirm",
            "no", "n", "cancel", "nope",
        }:
            return {"response": None}

    # Preserve pending mentor/slot selection.
    if state.get("awaitingSelection"):
        if message_text.strip().isdigit():
            return {"response": None}

    try:
        extracted = await extract_booking_intent(message_text)

        previous_preferences = state.get("preferences", {})

        updated_preferences = {
            **previous_preferences,
            "topic": extracted.topic or previous_preferences.get("topic"),
            "purpose": extracted.purpose or previous_preferences.get("purpose"),
            "budget": (
                extracted.budget
                if extracted.budget is not None
                else previous_preferences.get("budget")
            ),
            "preferredDate": (
                extracted.preferredDate
                or previous_preferences.get("preferredDate")
            ),
            "preferredTime": (
                extracted.preferredTime
                or previous_preferences.get("preferredTime")
            ),
            "timezone": (
                extracted.timezone
                or previous_preferences.get("timezone")
            ),
        }

        return {
            "intent": extracted.intent,
            "preferences": updated_preferences,
            "missingInformation": extracted.missingInformation,
            "awaitingSelection": None,
            "recommendedMentors": [],
            "availableSlots": [],
            "selectedMentorId": None,
            "selectedTopicId": None,
            "selectedAvailabilityId": None,
            "requiresConfirmation": False,
            "error": None,
        }

    except Exception as error:
        return {
            "intent": "UNKNOWN",
            "error": str(error),
            "response": (
                "Sorry, I couldn't understand your request. "
                "Could you please try again?"
            ),
        }


# =====================================
# GENERAL QUERY
# =====================================

async def handle_general_query(
    state: BookingAgentState,
) -> dict:

    return {
        "response": (
            "Welcome to Bit2Byte AI! I can help you find "
            "mentors according to your preferences and book personalized learning sessions. "
            "Which topic would you like to learn?"
        ),
    }


# =====================================
# UNKNOWN INTENT
# =====================================

async def handle_unknown_intent(
    state: BookingAgentState,
) -> dict:

    return {
        "response": (
            "I can help you find a mentor or book a learning session. "
            "Please tell me which DSA topic you're interested in."
        ),
    }


# =====================================
# FIND MENTOR
# =====================================

async def find_mentor(
    state: BookingAgentState,
) -> dict:

    preferences = state.get("preferences", {})

    topic = preferences.get("topic")

    if not topic:
        return {
            "response": "Which DSA topic would you like to learn?",
        }

    try:
        result = await find_mentors_tool(
            user_id=state["userId"],
            topic=topic,
            budget=preferences.get("budget"),
            preferred_date=preferences.get("preferredDate"),
            limit=5,
)

        mentors = result.get("mentors", [])

        if not mentors:
            topic_id, _ = get_topic_details(result)

            return {
                "selectedTopicId": topic_id,
                "recommendedMentors": [],
                "awaitingSelection": None,
                "response": result.get(
                    "message",
                    f"Sorry, I couldn't find any mentors for {topic}.",
                ),
            }

        topic_id, topic_name = get_topic_details(result)

        recommendations = []
        response_lines = [
            f"I found {len(mentors)} mentor(s) for {topic_name or topic}:\n"
        ]

        for index, mentor in enumerate(mentors, start=1):

            recommendations.append({
                "mentorProfileId": mentor["mentorProfileId"],
                "name": mentor["name"],
                "headline": mentor.get("headline"),
                "expertise": mentor.get("expertise", []),
            })

            response_lines.append(
                f"{index}. {mentor['name']}"
            )

            if mentor.get("headline"):
                response_lines.append(
                    f"   Headline: {mentor['headline']}"
                )

            if mentor.get("yearsOfExperience") is not None:
                response_lines.append(
                    f"   Experience: {mentor['yearsOfExperience']} years"
                )

            expertise = mentor.get("expertise", [])

            if expertise:
                response_lines.append(
                    f"   Expertise: {', '.join(expertise)}"
                )

            slots = mentor.get("availableSlots", [])

            if slots:
                response_lines.append("   Available sessions:")

                for slot in slots[:3]:
                    response_lines.append(
                        f"   - {slot.get('topic', topic)}: "
                        f"{slot.get('currency', 'INR')} "
                        f"{slot.get('sessionFee')}"
                    )

            response_lines.append("")

        response_lines.append(
            "Please enter the mentor number you'd like to select."
        )

        return {
            "recommendedMentors": recommendations,
            "selectedTopicId": topic_id,
            "awaitingSelection": "MENTOR",
            "selectedMentorId": None,
            "availableSlots": [],
            "selectedAvailabilityId": None,
            "response": "\n".join(response_lines),
            "error": None,
        }

    except Exception as error:
        return {
            "error": str(error),
            "response": (
                "I couldn't search for mentors right now. "
                "Please try again."
            ),
        }


# =====================================
# FIND AVAILABILITY
# =====================================

async def find_availability(
    state: BookingAgentState,
) -> dict:

    mentor_id = state.get("selectedMentorId")

    if not mentor_id:
        return {
            "response": "Please select a mentor first.",
        }

    preferences = state.get("preferences", {})

    try:
        result = await find_availability_tool(
            user_id=state["userId"],
            mentor_profile_id=mentor_id,
            topic_id=state.get("selectedTopicId"),
            budget=preferences.get("budget"),
            preferred_date=preferences.get("preferredDate"),
            limit=10,
)

        slots = result.get("slots", [])

        if not slots:
            return {
                "availableSlots": [],
                "selectedAvailabilityId": None,
                "awaitingSelection": None,
                "response": result.get(
                    "message",
                    "Sorry, this mentor has no available sessions matching your preferences.",
                ),
            }

        available_slots = []

        timezone = preferences.get("timezone") or "Asia/Kolkata"

        response_lines = [
            f"Here are the available sessions with "
            f"{result.get('mentor', {}).get('name', 'your selected mentor')}:\n"
        ]

        for index, slot in enumerate(slots, start=1):

            available_slots.append({
                "availabilityId": slot["availabilityId"],
                "topic": slot.get("topic", ""),
                "topicId": slot.get("topicId", ""),
                "startAt": slot["startAt"],
                "endAt": slot["endAt"],
                "sessionFee": float(slot["sessionFee"]),
                "currency": slot.get("currency", "INR"),
            })

            start_time = format_datetime(
                slot["startAt"],
                timezone,
            )

            end_time = format_datetime(
                slot["endAt"],
                timezone,
            )

            response_lines.append(
                f"{index}. {slot.get('topic', 'Session')}\n"
                f"   Start: {start_time}\n"
                f"   End: {end_time}\n"
                f"   Fee: {slot.get('currency', 'INR')} "
                f"{slot.get('sessionFee')}\n"
            )

        response_lines.append(
            "Please enter the session number you'd like to book."
        )

        return {
            "availableSlots": available_slots,
            "awaitingSelection": "AVAILABILITY",
            "selectedAvailabilityId": None,
            "response": "\n".join(response_lines),
            "error": None,
        }

    except Exception as error:
        logging.exception("FIND AVAILABILITY FAILED")

        return {
            "error": str(error),
            "response": (
                "I couldn't fetch available sessions right now. "
                "Please try again."
            ),
        }


# =====================================
# CREATE BOOKING
# =====================================

async def create_booking(
    state: BookingAgentState,
) -> dict:

    if state.get("selectedAvailabilityId"):
        return {
            "requiresConfirmation": True,
            "response": (
                "Are you sure you want to book this session? "
                "Please reply YES or NO."
            ),
        }

    return {
        "response": (
            "Let's find a mentor and available session first. "
            "Which DSA topic are you interested in?"
        ),
    }


# =====================================
# HANDLE SELECTION
# =====================================

async def handle_selection(
    state: BookingAgentState,
) -> dict:

    message = get_latest_message(state).strip()

    try:
        selection = int(message)
    except ValueError:
        return {
            "response": "Please enter a valid option number.",
        }

    if selection < 1:
        return {
            "response": "Please enter a valid option number.",
        }

    awaiting = state.get("awaitingSelection")

    # ---------------------------------
    # MENTOR SELECTION
    # ---------------------------------

    if awaiting == "MENTOR":

        mentors = state.get("recommendedMentors", [])

        if selection > len(mentors):
            return {
                "response": (
                    f"Please select a number between 1 and {len(mentors)}."
                ),
            }

        selected_mentor = mentors[selection - 1]

        return {
            "selectedMentorId": selected_mentor["mentorProfileId"],
            "selectedAvailabilityId": None,
            "awaitingSelection": None,
            "intent": "FIND_AVAILABILITY",
            "response": (
                f"You selected {selected_mentor['name']}. "
                "Let me check their available sessions."
            ),
        }

    # ---------------------------------
    # AVAILABILITY SELECTION
    # ---------------------------------

    if awaiting == "AVAILABILITY":

        slots = state.get("availableSlots", [])

        if selection > len(slots):
            return {
                "response": (
                    f"Please select a number between 1 and {len(slots)}."
                ),
            }

        selected_slot = slots[selection - 1]

        timezone = (
            state.get("preferences", {}).get("timezone")
            or "Asia/Kolkata"
        )

        start_time = format_datetime(
            selected_slot["startAt"],
            timezone,
        )

        end_time = format_datetime(
            selected_slot["endAt"],
            timezone,
        )

        return {
            "selectedAvailabilityId": selected_slot["availabilityId"],
            "awaitingSelection": None,
            "requiresConfirmation": True,
            "response": (
                "You selected this session:\n\n"
                f"Topic: {selected_slot.get('topic')}\n"
                f"Start: {start_time}\n"
                f"End: {end_time}\n"
                f"Fee: {selected_slot.get('currency', 'INR')} "
                f"{selected_slot.get('sessionFee')}\n\n"
                "Would you like to confirm this booking? "
                "Please reply YES or NO."
            ),
        }

    return {
        "response": (
            "There is no pending selection. "
            "Please tell me what topic you'd like to learn."
        ),
    }


# =====================================
# HANDLE BOOKING CONFIRMATION
# =====================================

async def handle_booking_confirmation(
    state: BookingAgentState,
) -> dict:

    message = get_latest_message(state).strip().lower()

    # ---------------------------------
    # CANCEL BOOKING
    # ---------------------------------

    if message in {"no", "n", "nope", "cancel"}:

        return {
            "requiresConfirmation": False,
            "selectedAvailabilityId": None,
            "response": (
                "No problem! Your booking was not created. "
                "Let me know if you'd like to explore other sessions."
            ),
        }

    # ---------------------------------
    # INVALID CONFIRMATION
    # ---------------------------------

    if message not in {"yes", "y", "confirm"}:

        return {
            "response": (
                "Please reply YES to confirm your booking "
                "or NO to cancel."
            ),
        }

    # ---------------------------------
    # VALIDATE STATE
    # ---------------------------------

    user_id = state.get("userId")
    availability_id = state.get("selectedAvailabilityId")
    conversation_id = state.get("conversationId")

    if not user_id or not availability_id or not conversation_id:
        return {
            "error": "Missing booking information",
            "response": (
                "Some booking information is missing. "
                "Please start the booking process again."
            ),
        }

    booking_id = state.get("bookingId")
    payment_details = state.get("paymentDetails")
    payment_order_id = state.get("paymentOrderId")

    try:

        # ---------------------------------
        # CREATE PENDING BOOKING
        # ---------------------------------

        if not booking_id:

            booking_result = await create_pending_booking_tool(
                user_id=user_id,
                availability_id=availability_id,
)

            booking = booking_result.get("booking", {})

            booking_id = booking.get("bookingId")

            if not booking_id:
                raise BackendAPIError(
                    "Booking was created but no booking ID was returned."
                )

        # ---------------------------------
        # CREATE PAYMENT ORDER
        # ---------------------------------

        if not payment_order_id or not payment_details:

            payment_result = await create_payment_order_tool(
                user_id=user_id,
                booking_id=booking_id,
                idempotency_key=f"agent-{conversation_id}-{booking_id}",
            )

            payment = payment_result.get("payment", {})

            payment_id = payment.get("paymentId")
            order_id = payment.get("orderId")
            amount = payment.get("amount")
            currency = payment.get("currency")
            key_id = payment.get("keyId")

            if not all([payment_id, order_id, amount, currency, key_id]):
                raise BackendAPIError("Payment order response is incomplete")

            payment_details = {
                "paymentId": payment_id,
                "orderId": order_id,
                "amount": amount,
                "currency": currency,
                "keyId": key_id,
            }

            payment_order_id = order_id

        # ---------------------------------
        # SUCCESS
        # ---------------------------------

        display_amount = payment_details["amount"] / 100

        return {
            "bookingId": booking_id,
            "paymentOrderId": payment_order_id,
            "paymentDetails": payment_details,
            "bookingStatus": "PENDING_PAYMENT",
            "requiresConfirmation": False,
            "response": (
                "Your booking has been created successfully!\n\n"
                f"Booking ID: {booking_id}\n"
                f"Amount: {payment_details['currency']} "
                f"{display_amount:.2f}\n\n"
                "Please complete the payment to confirm your session."
            ),
            "error": None,
        }

    except Exception as error:
        logging.exception("BOOKING CONFIRMATION FAILED")

        return {
            "bookingId": booking_id,
            "paymentOrderId": payment_order_id,
            "paymentDetails": payment_details,
            "bookingStatus": "PENDING_PAYMENT" if booking_id else None,
            "requiresConfirmation": True,
            "error": str(error),
            "response": (
                "I encountered a problem while processing your booking. "
                "Please reply YES to retry or NO to cancel."
            ),
        }