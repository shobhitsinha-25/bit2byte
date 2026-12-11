
import api from "./api";

export interface PaymentDetails {
  paymentId: string;
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface BookingAgentResponse {
  conversationId: string;
  response: string;
  bookingId?: string;
  paymentOrderId?: string;
  paymentDetails?: PaymentDetails;
  bookingStatus?: string;
  awaitingSelection?: "MENTOR" | "AVAILABILITY";
  requiresConfirmation?: boolean;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: BookingAgentResponse;
}

export const sendAgentMessage = async (
  message: string,
  conversationId?: string
): Promise<BookingAgentResponse> => {
  const response = await api.post<ApiResponse>(
    "/ai-agent/chat",
    {
      message,
      ...(conversationId && { conversationId }),
    }
  );

  return response.data.data;
};
