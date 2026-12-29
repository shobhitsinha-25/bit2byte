import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Send,
  Loader2,
  CreditCard,
  ChevronRight,
  Minimize2,
  ShieldCheck,
  ArrowUpRight,
  RotateCcw,
} from "lucide-react";

import ChatMessage from "./ChatMessage";
import { sendAgentMessage } from "../../../services/ai-agent.api";
import RazorpayCheckout from "../../../components/payment/RazorpayCheckout";

// Reusable Bit2Byte logo badge for the bot avatar
const Bit2ByteLogo = ({
  size = "md",
}: {
  size?: "sm" | "md" | "lg";
}) => {
  const dimensions =
    size === "sm"
      ? "h-7 w-7 rounded-lg"
      : size === "lg"
      ? "h-10 w-10 rounded-xl"
      : "h-9 w-9 rounded-xl";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-zinc-900 text-white shadow-sm ring-1 ring-zinc-900/10 ${dimensions}`}
    >
      <img
        src="../assets/bit2byte-logo.png"
        alt="Bit2Byte"
        className="h-full w-full object-cover"
        onError={(e) => {
          // Fallback to clean text mark if image path differs
          e.currentTarget.style.display = "none";
          const fallback = e.currentTarget.nextElementSibling as HTMLElement;
          if (fallback) fallback.style.display = "flex";
        }}
      />
      <span
        className="hidden h-full w-full items-center justify-center text-[11px] font-bold tracking-tighter text-white"
        aria-hidden="true"
      >
        B2B
      </span>
    </div>
  );
};

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface PaymentDetails {
  paymentId: string;
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

interface PendingPayment {
  bookingId: string;
  paymentDetails: PaymentDetails;
}

const suggestions = [
  "Find me a C++ mentor",
  "I want to learn Data Structures",
  "Find a mentor under ₹800",
];

const INITIAL_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! Welcome to Bit2Byte AI 👋\n\nI can help you find the right mentor, explore available sessions, and book your mentorship session.\n\nWhat would you like to learn today?",
};

const BookingChat = () => {
  // Controls whether the horizontal bar is expanded into the full agent chat
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(
    null
  );

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages, loading, pendingPayment, isOpen]);

  // Auto-resize textarea height cleanly
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`;
  }, [input]);

  const handleSend = async (message?: string) => {
    const text = (message ?? input).trim();

    if (!text || loading) return;

    if (!isOpen) setIsOpen(true);

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const result = await sendAgentMessage(text, conversationId);

      setConversationId(result.conversationId);

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.response,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Check whether the AI agent has created a pending booking
      // and returned an existing Razorpay order.
      if (
        result.bookingId &&
        result.paymentDetails &&
        result.bookingStatus === "PENDING_PAYMENT"
      ) {
        setPendingPayment({
          bookingId: result.bookingId,
          paymentDetails: result.paymentDetails,
        });

        toast.success("Your booking is ready for payment!");
      }
    } catch (error) {
      console.error("AI agent error:", error);

      toast.error("Unable to get a response. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------------------------------------------
  // 1. COLLAPSED HORIZONTAL TRIGGER BAR
  // ---------------------------------------------------------------------------
  if (!isOpen) {
    return (
      <div className="w-full">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white px-4 py-3.5 text-left shadow-xs transition-all duration-200 hover:border-zinc-300 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 sm:px-5"
        >
          {/* Left: Bit2Byte Logo + Status + Prompt Preview */}
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="relative">
              <Bit2ByteLogo size="lg" />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-zinc-900">
                  Bit2Byte AI Assistant
                </span>
                <span className="hidden rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-600 sm:inline-flex">
                  Online
                </span>
              </div>
              <p className="truncate text-xs text-zinc-500">
                {pendingPayment
                  ? "Payment pending — click to complete your mentor booking"
                  : "Ask Bit2Byte to match you with DSA & C++ mentors or book a slot..."}
              </p>
            </div>
          </div>

          {/* Right: Action CTA */}
          <div className="flex shrink-0 items-center gap-2.5">
            {pendingPayment && (
              <span className="hidden rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200/80 md:inline-block">
                Action Required
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition-colors group-hover:bg-zinc-800">
              <span>Chat</span>
              <ChevronRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </button>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. EXPANDED MODERN CHAT WORKSPACE
  // ---------------------------------------------------------------------------
  return (
    <div className="flex h-[calc(100vh-88px)] min-h-[560px] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-100 bg-white px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Bit2ByteLogo size="md" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-zinc-900">
                Bit2Byte AI
              </h2>
              <span className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Mentor Agent
              </span>
            </div>

            <p className="text-xs text-zinc-500">
              Mentor discovery & instant session booking
            </p>
          </div>
        </div>

        {/* Header Controls */}
        <div className="flex items-center gap-1.5">
          {messages.length > 1 && (
            <button
              type="button"
              onClick={() => {
                setMessages([INITIAL_MESSAGE]);
                setConversationId(undefined);
                setPendingPayment(null);
              }}
              title="New conversation"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-zinc-400 transition-colors hover:border-zinc-200 hover:bg-zinc-50 hover:text-zinc-700"
            >
              <RotateCcw size={15} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            title="Minimize to bar"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          >
            <Minimize2 size={13} />
            <span className="hidden sm:inline">Minimize</span>
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto bg-[#FAFAFA] px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-5">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              role={message.role}
              content={message.content}
            />
          ))}

          {/* Payment Section */}
          {pendingPayment && (
            <div className="ml-auto max-w-sm overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-zinc-100 bg-zinc-50/70 px-4 py-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
                  <CreditCard size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Complete Your Booking
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Session reserved • Awaiting confirmation
                  </p>
                </div>
              </div>

              <div className="p-4">
                <div className="mb-4 flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50 px-3.5 py-2.5">
                  <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Session Fee
                  </span>

                  <span className="text-lg font-semibold tracking-tight text-zinc-900">
                    {new Intl.NumberFormat("en-IN", {
                      style: "currency",
                      currency: pendingPayment.paymentDetails.currency,
                      maximumFractionDigits: 2,
                    }).format(pendingPayment.paymentDetails.amount / 100)}
                  </span>
                </div>

                <RazorpayCheckout
                  bookingId={pendingPayment.bookingId}
                  existingOrder={pendingPayment.paymentDetails}
                  onPaymentVerified={(verification) => {
                    setPendingPayment(null);

                    setMessages((prev) => [
                      ...prev,
                      {
                        id: crypto.randomUUID(),
                        role: "assistant",
                        content:
                          `🎉 Congratulations! Your payment was successful and your mentorship session is now booked!\n\n` +
                          `Your booking status: ${verification.bookingStatus}\n\n` +
                          `Your mentor is ready to help you on your DSA journey. See you in the session! 🚀`,
                      },
                    ]);
                  }}
                />

                <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
                  <ShieldCheck size={13} className="text-emerald-600" />
                  <span>256-bit SSL encrypted checkout via Razorpay</span>
                </div>
              </div>
            </div>
          )}

          {/* Typing / Thinking Indicator */}
          {loading && (
            <div className="flex items-center gap-2.5 py-1">
              <Bit2ByteLogo size="sm" />
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-500 shadow-xs">
                <Loader2 size={13} className="animate-spin text-zinc-700" />
                <span>Thinking...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Prompt Suggestions */}
      {messages.length === 1 && (
        <div className="border-t border-zinc-100 bg-white px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={loading}
                onClick={() => handleSend(suggestion)}
                className="group inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50/60 px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition-all hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50"
              >
                <span>{suggestion}</span>
                <ArrowUpRight
                  size={12}
                  className="text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-700"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Command Input Dock */}
      <div className="border-t border-zinc-200/80 bg-white px-4 py-3.5 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-end gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5 transition-all focus-within:border-zinc-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-zinc-900/5">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Message Bit2Byte AI to find or book a mentor..."
              rows={1}
              disabled={loading}
              className="max-h-32 min-h-[38px] flex-1 resize-none bg-transparent px-3 py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
            />

            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white transition-all hover:bg-zinc-800 active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={15} />
              )}
            </button>
          </div>

          <p className="mt-2 text-center text-[11px] text-zinc-400">
            Bit2Byte AI can make mistakes. Verify mentor and session details
            before confirming payment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default BookingChat;