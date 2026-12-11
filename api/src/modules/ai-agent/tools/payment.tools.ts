
import { createPaymentOrder } from "../../payment/payment.service.js";

interface CreateAgentPaymentOrderInput {
  studentId: string;
  bookingId: string;
  idempotencyKey: string;
}

export const createAgentPaymentOrder = async ({
  studentId,
  bookingId,
  idempotencyKey,
}: CreateAgentPaymentOrderInput) => {
  // 1. Validate input
  if (!studentId || !bookingId || !idempotencyKey) {
    throw new Error(
      "Student ID, booking ID and idempotency key are required."
    );
  }

  // 2. Delegate order creation to the existing payment service
  const paymentOrder = await createPaymentOrder(
    studentId,
    { bookingId },
    idempotencyKey
  );

  // 3. Return frontend checkout details
  return {
    success: true,
    payment: {
      paymentId: paymentOrder.paymentId,
      orderId: paymentOrder.orderId,
      amount: paymentOrder.amount,
      currency: paymentOrder.currency,
      keyId: paymentOrder.keyId,
    },
    message: "Payment order created successfully.",
  };
};
