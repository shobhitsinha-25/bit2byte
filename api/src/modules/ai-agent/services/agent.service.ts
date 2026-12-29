import {
  AIMessage,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";

import {
  createConversation,
  getConversation,
  restoreAgentState,
  saveAgentState,
  saveConversationMessage,
} from "./conversation.service.js";

import type { BookingAgentStateType } from "../graph/booking.state.js";

interface RunAgentInput {
  userId: string;
  message: string;
  conversationId?: string;
}

interface PythonAgentResponse {
  success: boolean;
  data?: {
    state?: Record<string, any>;
  };
}

const serializeMessage = (message: any) => {
  if (message instanceof HumanMessage) {
    return { role: "user", content: String(message.content) };
  }

  if (message instanceof AIMessage) {
    return { role: "assistant", content: String(message.content) };
  }

  if (message instanceof SystemMessage) {
    return { role: "system", content: String(message.content) };
  }

  return {
    role: "system",
    content: String(message.content ?? ""),
  };
};

const restorePythonState = (
  pythonState: Record<string, any>,
): BookingAgentStateType => {
  const messages = (pythonState.messages ?? []).map((message: any) => {
    const type = message.type ?? message.role;
    const content = String(message.content ?? "");

    switch (type) {
      case "human":
      case "user":
        return new HumanMessage(content);

      case "ai":
      case "assistant":
        return new AIMessage(content);

      case "system":
        return new SystemMessage(content);

      default:
        return new SystemMessage(content);
    }
  });

  const availableSlots = (pythonState.availableSlots ?? []).map(
    (slot: any) => ({
      ...slot,
      startAt: new Date(slot.startAt),
      endAt: new Date(slot.endAt),
    }),
  );

  return {
    ...pythonState,
    messages,
    availableSlots,
  } as BookingAgentStateType;
};

export const runBookingAgent = async ({
  userId,
  message,
  conversationId,
}: RunAgentInput) => {
  // 1. Create or load conversation
  if (conversationId) {
    await getConversation(conversationId, userId);
  } else {
    const conversation = await createConversation(userId);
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

  // 4. Preserve previous messages and append the new message
  const previousMessages = (previousState?.messages ?? []).map(
    serializeMessage,
  );

  const agentState = {
    ...previousState,
    userId,
    conversationId,
    messages: [
      ...previousMessages,
      {
        role: "user",
        content: message,
      },
    ],
  };

  // 5. Call Python FastAPI service
  const agentUrl = process.env.AI_AGENT_URL;
  const agentSecret = process.env.AGENT_SERVICE_SECRET;

  if (!agentUrl || !agentSecret) {
    throw new Error("AI Agent service configuration is missing");
  }

  const agentResponse = await fetch(
    `${agentUrl.replace(/\/$/, "")}/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-agent-secret": agentSecret,
      },
      body: JSON.stringify({
        userId,
        conversationId,
        message,
        state: agentState,
      }),
    },
  );

  if (!agentResponse.ok) {
    throw new Error(
      `AI Agent service failed with status ${agentResponse.status}`,
    );
  }

  const agentResult =
    (await agentResponse.json()) as PythonAgentResponse;

  if (!agentResult.success || !agentResult.data?.state) {
    throw new Error("Invalid response from AI Agent service");
  }

  // 6. Convert Python state into the expected TypeScript state
  const result = restorePythonState(agentResult.data.state);

  // 7. Save updated agent state in Express database
  await saveAgentState(
    conversationId,
    userId,
    result,
  );

  // 8. Save assistant response
  const response =
    (result.response as string) ??
    "I couldn't generate a response.";

  await saveConversationMessage(
    conversationId,
    "assistant",
    response,
  );

  // 9. Return existing frontend response contract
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