
import { HumanMessage } from "@langchain/core/messages";

import { bookingGraph } from "../graph/booking.graph.js";

import {
  createConversation,
  getConversation,
  restoreAgentState,
  saveAgentState,
  saveConversationMessage,
} from "./conversation.service.js";

interface RunAgentInput {
  userId: string;
  message: string;
  conversationId?: string;
}

export const runBookingAgent = async ({
  userId,
  message,
  conversationId,
}: RunAgentInput) => {
  // 1. Create or load conversation
  let conversation;

  if (conversationId) {
    conversation = await getConversation(conversationId, userId);
  } else {
    conversation = await createConversation(userId);
    conversationId = conversation.id;
  }

  // 2. Restore previous agent state
  const previousState = await restoreAgentState(
    conversationId,
    userId,
  );

  // 3. Save incoming user message
  await saveConversationMessage(
    conversationId,
    "user",
    message,
  );

  // 4. Prepare LangGraph input
  const input = previousState
    ? {
        ...previousState,
        messages: [new HumanMessage(message)],
      }
    : {
        userId,
        conversationId,
        messages: [new HumanMessage(message)],
      };

  // 5. Execute LangGraph
  const result = await bookingGraph.invoke(input);

  // 6. Save updated agent state
  await saveAgentState(
    conversationId,
    userId,
    result,
  );

  // 7. Save assistant response
  const response =
    result.response ?? "I couldn't generate a response.";

  await saveConversationMessage(
    conversationId,
    "assistant",
    response,
  );

  // 8. Return result
  return {
    conversationId,
    response,
    bookingId: result.bookingId,
    paymentOrderId: result.paymentOrderId,
    paymentDetails: result.paymentDetails,
    bookingStatus: result.bookingStatus,
    awaitingSelection: result.awaitingSelection,
    requiresConfirmation: result.requiresConfirmation,
  };
};
