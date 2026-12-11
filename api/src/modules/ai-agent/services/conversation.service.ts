
import prisma from "../../../config/database.js";
import {
  AIMessage,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";
import type { BaseMessage } from "@langchain/core/messages";
import type { BookingAgentStateType } from "../graph/booking.state.js";

type StoredMessage = {
  type: "human" | "ai" | "system";
  content: string;
};

const serializeMessages = (messages: BaseMessage[]): StoredMessage[] => {
  return messages.map((message) => {
    const type =
      message instanceof HumanMessage
        ? "human"
        : message instanceof AIMessage
          ? "ai"
          : "system";

    return {
      type,
      content:
        typeof message.content === "string"
          ? message.content
          : JSON.stringify(message.content),
    };
  });
};

const deserializeMessages = (messages: StoredMessage[]): BaseMessage[] => {
  return messages.map((message) => {
    switch (message.type) {
      case "human":
        return new HumanMessage(message.content);
      case "ai":
        return new AIMessage(message.content);
      default:
        return new SystemMessage(message.content);
    }
  });
};

// Create a new conversation
export const createConversation = async (userId: string) => {
  return prisma.conversation.create({
    data: {
      userId,
    },
  });
};

// Load a conversation with its messages and agent state
export const getConversation = async (
  conversationId: string,
  userId: string,
) => {
  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      userId,
      isActive: true,
    },
    include: {
      messages: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });

  if (!conversation) {
    throw new Error("Conversation not found.");
  }

  return conversation;
};

// Save a message
export const saveConversationMessage = async (
  conversationId: string,
  role: "user" | "assistant",
  content: string,
) => {
  return prisma.conversationMessage.create({
    data: {
      conversationId,
      role,
      content,
    },
  });
};

// Save the latest LangGraph state
export const saveAgentState = async (
  conversationId: string,
  userId: string,
  state: BookingAgentStateType,
) => {
  const serializedState = {
    ...state,
    messages: serializeMessages(state.messages),
  };

  return prisma.conversation.updateMany({
    where: {
      id: conversationId,
      userId,
      isActive: true,
    },
    data: {
      agentState: JSON.parse(JSON.stringify(serializedState)),
    },
  });
};

// Restore LangGraph state
export const restoreAgentState = async (
  conversationId: string,
  userId: string,
): Promise<BookingAgentStateType | null> => {
  const conversation = await getConversation(conversationId, userId);

  if (!conversation.agentState) {
    return null;
  }

  const storedState = conversation.agentState as Record<string, unknown>;

  const messages = deserializeMessages(
    (storedState.messages ?? []) as StoredMessage[],
  );

  const availableSlots = (
    storedState.availableSlots ?? []
  ) as Array<Record<string, unknown>>;

  return {
    ...storedState,
    messages,
    availableSlots: availableSlots.map((slot) => ({
      ...slot,
      startAt: new Date(slot.startAt as string),
      endAt: new Date(slot.endAt as string),
    })),
  } as BookingAgentStateType;
};

// Get conversation history
export const getConversationHistory = async (
  conversationId: string,
  userId: string,
) => {
  const conversation = await getConversation(conversationId, userId);

  return conversation.messages;
};
