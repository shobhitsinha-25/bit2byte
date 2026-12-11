
import "../../../config/load-env.js";

const { default: prisma } = await import(
  "../../../config/database.js"
);

const { createAgentPaymentOrder } = await import(
  "../tools/payment.tools.js"
);

const testPaymentOrder = async () => {
  try {
    // Find an existing pending booking
    const booking = await prisma.booking.findFirst({
      where: {
        status: "PENDING_PAYMENT",
        expiresAt: {
          gt: new Date(),
        },
      },
      select: {
        id: true,
        studentId: true,
        amount: true,
        currency: true,
      },
    });

    if (!booking) {
      console.log("No payable pending booking found.");
      return;
    }

    console.log("Testing booking:", booking.id);

    const result = await createAgentPaymentOrder({
      studentId: booking.studentId,
      bookingId: booking.id,
      idempotencyKey: crypto.randomUUID(),
    });

    console.log("\nPayment order result:");
    console.dir(result, { depth: null });
  } catch (error) {
    console.error("Payment order creation failed:", error);
  } finally {
    await prisma.$disconnect();
  }
};

await testPaymentOrder();
