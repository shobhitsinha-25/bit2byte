
import { useRef, useState } from "react";
import { toast } from "sonner";
import axios from "axios";

import {
  createPaymentOrder,
  verifyPayment,
  type VerifyPaymentResponse,
} from "../../services/payment.api";

import { loadRazorpayScript } from "../../services/razorpay-checkout";

export interface ExistingPaymentDetails {
  paymentId: string;
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

interface RazorpayPaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayPaymentFailure {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
    source?: string;
    step?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
}

interface RazorpayCheckoutProps {
  bookingId: string;
  studentName?: string;
  studentEmail?: string;

  // Reuse the order already created by the AI agent.
  existingOrder?: ExistingPaymentDetails;

  // Called only after backend verification succeeds.
  onPaymentVerified?: (
    result: VerifyPaymentResponse["data"]
  ) => void;
}

const RazorpayCheckout = ({
  bookingId,
  studentName,
  studentEmail,
  existingOrder,
  onPaymentVerified,
}: RazorpayCheckoutProps) => {
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const idempotencyKeyRef = useRef<string | null>(null);
  const verificationInProgressRef = useRef(false);

  const getIdempotencyKey = () => {
    if (idempotencyKeyRef.current) {
      return idempotencyKeyRef.current;
    }

    const storageKey = `bit2byte:payment-idempotency:${bookingId}`;

    let key = sessionStorage.getItem(storageKey);

    if (!key) {
      key = crypto.randomUUID();
      sessionStorage.setItem(storageKey, key);
    }

    idempotencyKeyRef.current = key;

    return key;
  };

  const handlePaymentVerification = async (
    response: RazorpayPaymentResponse
  ) => {
    if (verificationInProgressRef.current) return;

    verificationInProgressRef.current = true;
    setVerifying(true);

    try {
      // Verify the Razorpay signature through your backend.
      const verificationResponse = await verifyPayment({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
      });

      if (!verificationResponse.success) {
        throw new Error(
          verificationResponse.message ||
            "Payment verification failed."
        );
      }

      console.log(
        "Payment verified successfully:",
        verificationResponse.data
      );

      toast.success("Payment verified successfully!");

      // Notify BookingChat only after backend verification.
      onPaymentVerified?.(verificationResponse.data);
    } catch (error: unknown) {
      console.error("Payment verification error:", error);

      let message = "Payment verification failed. Please contact support.";

      if (axios.isAxiosError(error)) {
        message =
          error.response?.data?.message ||
          error.message ||
          message;
      } else if (error instanceof Error) {
        message = error.message;
      }

      toast.error(message);
    } finally {
      verificationInProgressRef.current = false;
      setVerifying(false);
    }
  };

  const handlePayment = async () => {
    if (loading || verifying) return;

    try {
      setLoading(true);

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout");
      }

      let order: ExistingPaymentDetails;

      if (existingOrder) {
        // AI-agent flow: reuse the order already created by the backend.
        order = existingOrder;
      } else {
        // Manual booking flow: create or retrieve the order.
        const orderResponse = await createPaymentOrder(
          bookingId,
          getIdempotencyKey()
        );

        order = orderResponse.data;
      }

      const options: RazorpayCheckoutOptions = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,

        name: "Bit2Byte",
        description: "Mentorship Session",

        order_id: order.orderId,

        prefill: {
          name: studentName,
          email: studentEmail,
        },

        theme: {
          color: "#2563EB",
        },

        handler: async (response) => {
          await handlePaymentVerification(response);
        },

        modal: {
          ondismiss: () => {
            console.log("Razorpay Checkout closed");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response: unknown) => {
        if (
          typeof response !== "object" ||
          response === null ||
          !("error" in response)
        ) {
          console.error("Unknown Razorpay payment failure:", response);
          toast.error("Payment failed. Please try again.");
          return;
        }

        const failure = response as RazorpayPaymentFailure;

        console.error("Payment failed:", failure.error);

        toast.error(
          failure.error?.description ||
            "Payment failed. Please try again."
        );
      });

      razorpay.open();
    } catch (error: unknown) {
      console.error("Payment initialization error:", error);

      let message = "Unable to initialize payment";

      if (axios.isAxiosError(error)) {
        message =
          error.response?.data?.message ||
          error.message ||
          message;
      } else if (error instanceof Error) {
        message = error.message;
      }

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handlePayment}
      disabled={loading || verifying}
      className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading
        ? "Initializing Payment..."
        : verifying
          ? "Verifying Payment..."
          : "Pay Now"}
    </button>
  );
};

export default RazorpayCheckout;
