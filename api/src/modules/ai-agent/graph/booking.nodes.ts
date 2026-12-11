
import type { BookingAgentStateType } from "./booking.state.js";

import { extractBookingIntent } from "../services/intent-extractor.service.js";
import { findMatchingMentors } from "../tools/mentor.tools.js";
import { findMentorAvailability } from "../tools/availability.tools.js";
import { createPendingBooking } from "../tools/booking.tools.js";
import { createAgentPaymentOrder } from "../tools/payment.tools.js";

// --------------------------------------------------
// 1. UNDERSTAND INTENT
// --------------------------------------------------


export const understandIntent = async (
  state: BookingAgentStateType
) => {
  console.log("Executing UNDERSTAND_INTENT node");

  // Existing confirmation handling
  if (state.requiresConfirmation) {
    const latestMessage = state.messages.at(-1);
    const message =
      typeof latestMessage?.content === "string"
        ? latestMessage.content.trim().toUpperCase()
        : "";

    if (message === "YES" || message === "NO") {
      return {
        intent: state.intent,
        requiresConfirmation: true,
      };
    }

    // A new question instead of YES/NO:
    // cancel the pending confirmation and process the new request.
  }

  const latestMessage = state.messages.at(-1);

  const message =
    typeof latestMessage?.content === "string"
      ? latestMessage.content.trim()
      : "";

  // Handle an active numbered selection.
  if (state.awaitingSelection) {
    const isNumberSelection = /^\d+$/.test(message);

    if (isNumberSelection) {
      console.log(
        `Pending selection detected: ${state.awaitingSelection}`
      );

      return {
        intent: state.intent,
        requiresConfirmation: false,
      };
    }

    console.log(
      "New user request detected. Clearing previous selection."
    );

    // Clear the old selection context.
    // Continue below and let Gemini understand the new request.
  }

  try {
    const extractedIntent = await extractBookingIntent(message);

    console.log("Gemini extracted booking intent:", extractedIntent);

    return {
      intent: extractedIntent.intent,

      preferences: {
        ...state.preferences,
        topic: extractedIntent.topic ?? undefined,
        purpose: extractedIntent.purpose ?? undefined,
        budget: extractedIntent.budget ?? undefined,
        preferredDate:
          extractedIntent.preferredDate ?? undefined,
        preferredTime:
          extractedIntent.preferredTime ?? undefined,
        timezone: extractedIntent.timezone ?? undefined,
      },

      awaitingSelection: undefined,
      recommendedMentors: [],
      availableSlots: [],
      selectedMentorId: undefined,
      selectedTopicId: undefined,
      selectedAvailabilityId: undefined,

      requiresConfirmation: false,
      missingInformation: extractedIntent.missingInformation,
      error: undefined,
    };
  } catch (error) {
    console.error("Intent extraction failed:", error);

    return {
      intent: "UNKNOWN" as const,
      response:
        "Sorry, I couldn't understand that. Could you please try again?",
    };
  }
};


// --------------------------------------------------
// 2. FIND MENTOR
// --------------------------------------------------

export const findMentor = async (
  state: BookingAgentStateType
) => {
  console.log("Executing FIND_MENTOR node");

  try {
    const { topic, budget, preferredDate } = state.preferences;

    if (!topic) {
      return {
        response:
          "Which topic would you like to learn? For example, Node.js, React, or System Design.",
        missingInformation: ["topic"],
      };
    }

    const result = await findMatchingMentors({
      topic,
      ...(budget !== undefined && { budget }),
      ...(preferredDate !== undefined && { preferredDate }),
      limit: 5,
    });

    if (result.mentors.length === 0) {
      return {
        recommendedMentors: [],
        selectedTopicId: result.topic?.id,
        response: result.message,
      };
    }

    const recommendedMentors = result.mentors.map((mentor) => ({
      mentorProfileId: mentor.mentorProfileId,
      name: mentor.name,
      headline: mentor.headline ?? undefined,
      expertise: mentor.expertise,
    }));

    const mentorDetails = result.mentors.map((mentor, index) => {
      const slots = mentor.availableSlots
        .map((slot, slotIndex) => {
          return (
            `   Slot ${slotIndex + 1}: ` +
            `${new Date(slot.startAt).toISOString()} - ` +
            `${new Date(slot.endAt).toISOString()}\n` +
            `   Fee: ${slot.currency} ${slot.sessionFee}\n` +
            `   Availability ID: ${slot.availabilityId}`
          );
        })
        .join("\n\n");

      return (
        `${index + 1}. ${mentor.name}\n` +
        `   Headline: ${mentor.headline ?? "Not provided"}\n` +
        `   Experience: ${mentor.yearsOfExperience} years\n` +
        `   Expertise: ${mentor.expertise.join(", ")}\n` +
        `   Available slots:\n${slots}`
      );
    });

    return {
  recommendedMentors,
  selectedTopicId: result.topic?.id,

  // Important: wait for the student's mentor selection.
  awaitingSelection: "MENTOR" as const,

  response:
    `${result.message}\n\n` +
    mentorDetails.join("\n\n"),

  missingInformation: [],
  error: undefined,
};
  } catch (error) {
    console.error("Mentor discovery failed:", error);

    return {
      response:
        "Something went wrong while searching for mentors. Please try again.",
      error: "MENTOR_DISCOVERY_FAILED",
    };
  }
};

// --------------------------------------------------
// 3. FIND AVAILABILITY
// --------------------------------------------------


export const findAvailability = async (
  state: BookingAgentStateType
) => {
  console.log("Executing FIND_AVAILABILITY node");

  try {
    const mentorProfileId = state.selectedMentorId;

    if (!mentorProfileId) {
      return {
        response:
          "Please select a mentor first so I can check their available sessions.",
        missingInformation: ["selectedMentorId"],
      };
    }

    const { budget, preferredDate } = state.preferences;

    const result = await findMentorAvailability({
      mentorProfileId,

      ...(state.selectedTopicId && {
        topicId: state.selectedTopicId,
      }),

      ...(budget !== undefined && { budget }),
      ...(preferredDate !== undefined && { preferredDate }),

      limit: 10,
    });

    if (result.slots.length === 0) {
      return {
        availableSlots: [],
        selectedAvailabilityId: undefined,
        awaitingSelection: undefined,
        response: result.message,
        missingInformation: [],
      };
    }

    // Save slots in graph state for subsequent selection.
    const availableSlots = result.slots.map((slot) => ({
      availabilityId: slot.availabilityId,
      topic: slot.topic,
      topicId: slot.topicId,
      startAt: slot.startAt,
      endAt: slot.endAt,
      sessionFee: slot.sessionFee,
      currency: slot.currency,
    }));

    const slotDetails = availableSlots.map((slot, index) => {
      return (
        `${index + 1}. ${slot.topic}\n` +
        `   Start: ${new Date(slot.startAt).toISOString()}\n` +
        `   End: ${new Date(slot.endAt).toISOString()}\n` +
        `   Fee: ${slot.currency} ${slot.sessionFee}`
      );
    });

    return {
      availableSlots,
      selectedAvailabilityId: undefined,
      awaitingSelection: "AVAILABILITY" as const,

      response:
        `${result.message}\n\n` +
        slotDetails.join("\n\n") +
        "\n\nPlease select a slot by entering its number.",

      missingInformation: [],
      error: undefined,
    };
  } catch (error) {
    console.error("Availability discovery failed:", error);

    return {
      response:
        "Something went wrong while checking availability. Please try again.",
      error: "AVAILABILITY_DISCOVERY_FAILED",
    };
  }
};


// --------------------------------------------------
// 4. CREATE BOOKING (NEXT IMPLEMENTATION)
// --------------------------------------------------

export const createBooking = async (
  state: BookingAgentStateType
) => {
  console.log("Executing CREATE_BOOKING node");

  return {
    response: "Let's collect the required booking details.",
  };
};

// --------------------------------------------------
// 5. GENERAL QUERY
// --------------------------------------------------

export const handleGeneralQuery = async (
  state: BookingAgentStateType
) => {
  console.log("Executing GENERAL_QUERY node");

  return {
    response:
      "Welcome to Bit2Byte! I can help you find mentors and book sessions.",
  };
};

// --------------------------------------------------
// 6. UNKNOWN INTENT
// --------------------------------------------------

export const handleUnknownIntent = async (
  state: BookingAgentStateType
) => {
  console.log("Executing UNKNOWN node");

  return {
    response:
      "Could you explain what you're looking for? I can help you find a mentor or book a session.",
  };
};

export const handleSelection = async (state: BookingAgentStateType) => {
  console.log("Executing HANDLE_SELECTION node");

  try {
    const lastMessage = state.messages.at(-1);
    const content = lastMessage?.content;

    const message =
      typeof content === "string" ? content.trim() : "";

    // Accept only a positive integer selection for now.
    const selectedNumber = Number(message);

    if (
      !message ||
      !Number.isInteger(selectedNumber) ||
      selectedNumber < 1
    ) {
      return {
        response: "Please enter a valid option number.",
        missingInformation: [],
      };
    }

    // CASE 1: Student is selecting a mentor.
    if (state.awaitingSelection === "MENTOR") {
      const mentors = state.recommendedMentors;

      if (selectedNumber > mentors.length) {
        return {
          response: `Please select a mentor between 1 and ${mentors.length}.`,
          missingInformation: [],
        };
      }

      const selectedMentor = mentors[selectedNumber - 1];

if (!selectedMentor) {
  return {
    response: "Invalid mentor selection. Please select a valid mentor number.",
    missingInformation: [],
  };
}

console.log("Selected mentor:", selectedMentor.name);

      console.log("Selected mentor:", selectedMentor.name);

      return {
        selectedMentorId: selectedMentor.mentorProfileId,
        selectedAvailabilityId: undefined,
        awaitingSelection: undefined,
        intent: "FIND_AVAILABILITY",
        response: `You selected ${selectedMentor.name}. Let me find their available sessions.`,
        missingInformation: [],
        error: undefined,
      };
    }

    // CASE 2: Student is selecting an availability slot.
    if (state.awaitingSelection === "AVAILABILITY") {
      const slots = state.availableSlots;

      if (selectedNumber > slots.length) {
        return {
          response: `Please select a slot between 1 and ${slots.length}.`,
          missingInformation: [],
        };
      }

      const selectedSlot = slots[selectedNumber - 1];
      if (!selectedSlot) {
  return {
    response: "Invalid slot selection. Please select a valid slot number.",
    missingInformation: [],
  };
}

      console.log(
        "Selected availability:",
        selectedSlot.availabilityId
      );

      return {
        selectedAvailabilityId: selectedSlot.availabilityId,
        awaitingSelection: undefined,
        requiresConfirmation: true,
        response:
          `You selected ${selectedSlot.topic}.\n\n` +
          `Date: ${new Date(selectedSlot.startAt).toLocaleString("en-IN", {
            timeZone: state.preferences.timezone || "Asia/Kolkata",
          })}\n` +
          `Fee: ${selectedSlot.currency} ${selectedSlot.sessionFee}\n\n` +
          `Would you like me to proceed with this booking? Please reply YES or NO.`,
        missingInformation: [],
        error: undefined,
      };
    }

    return {
      response: "There is no pending selection. Please tell me what you would like to do.",
      missingInformation: [],
    };
  } catch (error) {
    console.error("Selection handling failed:", error);

    return {
      error: "SELECTION_FAILED",
      response: "I couldn't process your selection. Please try again.",
    };
  }
};


export const handleBookingConfirmation = async (
  state: BookingAgentStateType
) => {
  console.log("Executing BOOKING_CONFIRMATION node");

  const lastMessage = state.messages.at(-1);
  const content = lastMessage?.content;

  const message =
    typeof content === "string"
      ? content.trim().toLowerCase()
      : "";

  // 1. Student declines the booking
  if (["no", "nope", "cancel"].includes(message)) {
    return {
      requiresConfirmation: false,
      selectedAvailabilityId: undefined,
      response:
        "No problem! Your booking has been cancelled. No payment or booking was created.",
      missingInformation: [],
      error: undefined,
    };
  }

  // 2. Invalid confirmation
  if (!["yes", "y", "confirm"].includes(message)) {
    return {
      response: "Please confirm your booking by replying YES or NO.",
      missingInformation: [],
    };
  }

  // 3. Validate required information
  if (!state.userId || !state.selectedAvailabilityId) {
    return {
      requiresConfirmation: false,
      error: "BOOKING_INFORMATION_MISSING",
      response:
        "Your student account or selected session is missing. Please start the booking process again.",
    };
  }

  // Keep this outside try so it is available in catch.
  let bookingId = state.bookingId;

  try {
    // 4. Create booking only if it does not already exist.
    if (!bookingId) {
      const bookingResult = await createPendingBooking({
        studentId: state.userId,
        availabilityId: state.selectedAvailabilityId,
      });

      bookingId = bookingResult.booking.bookingId;

      console.log("Pending booking created:", bookingId);
    }

    // 5. Create Razorpay order if checkout details are not already stored.
    if (!state.paymentOrderId || !state.paymentDetails) {
      const paymentResult = await createAgentPaymentOrder({
        studentId: state.userId,
        bookingId,
        idempotencyKey:
          `ai-agent-${state.conversationId}-${bookingId}`,
      });

      console.log(
        "Razorpay order created:",
        paymentResult.payment.orderId
      );

      return {
        bookingId,
        paymentOrderId: paymentResult.payment.orderId,
        paymentDetails: paymentResult.payment,
        bookingStatus: "PENDING_PAYMENT",
        requiresConfirmation: false,
        response:
          `Your session has been reserved successfully!\n\n` +
          `Booking reference: ${bookingId}\n` +
          `Payment amount: ${paymentResult.payment.currency} ` +
          `${paymentResult.payment.amount / 100}\n\n` +
          `Your payment order is ready. Please complete the payment to confirm your session.`,
        missingInformation: [],
        error: undefined,
      };
    }

    // 6. An existing payment order is already available.
    return {
      bookingId,
      paymentOrderId: state.paymentOrderId,
      paymentDetails: state.paymentDetails,
      bookingStatus: state.bookingStatus ?? "PENDING_PAYMENT",
      requiresConfirmation: false,
      response:
        "Your payment order has already been created. Please complete the pending payment.",
      missingInformation: [],
      error: undefined,
    };
  } catch (error) {
    console.error("Booking confirmation failed:", error);

    return {
      bookingId,
      requiresConfirmation: true,
      error: "BOOKING_CONFIRMATION_FAILED",
      response:
        error instanceof Error
          ? `I couldn't complete the booking: ${error.message}. Please reply YES to retry or NO to cancel.`
          : "I couldn't complete the booking. Please reply YES to retry or NO to cancel.",
      missingInformation: [],
    };
  }
};
