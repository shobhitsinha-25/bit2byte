
import { Annotation } from "@langchain/langgraph";
import type { BaseMessage } from "@langchain/core/messages";

export const BookingAgentState = Annotation.Root({
  // USER AND CONVERSATION
  userId: Annotation<string>(),
  conversationId: Annotation<string>(),

  messages: Annotation<BaseMessage[]>({
    reducer: (current, update) => current.concat(update),
    default: () => [],
  }),

  // INTENT AND PREFERENCES
  intent: Annotation<string | undefined>(),

  preferences: Annotation<{
    topic?: string;
    topicIds: string[];
    purpose?: string;
    budget?: number;
    preferredDate?: string;
    preferredTime?: string;
    timezone?: string;
  }>({
    reducer: (_, update) => update,
    default: () => ({
      topicIds: [],
    }),
  }),

  // MENTOR DISCOVERY
  recommendedMentors: Annotation<
    Array<{
      mentorProfileId: string;
      name: string;
      headline?: string;
      expertise: string[];
    }>
  >({
    reducer: (_, update) => update,
    default: () => [],
  }),

  selectedMentorId: Annotation<string | undefined>(),
  selectedTopicId: Annotation<string | undefined>(),

  // AVAILABILITY DISCOVERY
  availableSlots: Annotation<
    Array<{
      availabilityId: string;
      topic: string;
      topicId: string;
      startAt: Date;
      endAt: Date;
      sessionFee: number;
      currency: string;
    }>
  >({
    reducer: (_, update) => update,
    default: () => [],
  }),

  selectedAvailabilityId: Annotation<string | undefined>(),

  // SELECTION TRACKING
  awaitingSelection: Annotation<
    "MENTOR" | "AVAILABILITY" | undefined
  >({
    reducer: (_, update) => update,
    default: () => undefined,
  }),

  // BOOKING AND PAYMENT
  bookingId: Annotation<string | undefined>(),

  paymentOrderId: Annotation<string | undefined>(),

  paymentDetails: Annotation<{
    paymentId: string;
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
  } | undefined>({
    reducer: (_, update) => update,
    default: () => undefined,
  }),

  bookingStatus: Annotation<string | undefined>(),

  requiresConfirmation: Annotation<boolean>({
    reducer: (_, update) => update,
    default: () => false,
  }),

  // RESPONSE AND VALIDATION
  missingInformation: Annotation<string[]>({
    reducer: (_, update) => update,
    default: () => [],
  }),

  response: Annotation<string | undefined>(),

  error: Annotation<string | undefined>(),
});

export type BookingAgentStateType =
  typeof BookingAgentState.State;
