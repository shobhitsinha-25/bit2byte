import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Send,
  Bot,
  Sparkles,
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
          className="group relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-3.5 text-left shadow-sm transition-all duration-200 hover:border-blue-400/70 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          {/* Subtle top gradient accent */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 opacity-75 transition-opacity group-hover:opacity-100" />

          {/* Left: Agent Icon + Status + Prompt Preview */}
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <Bot size={20} />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-slate-900">
                  Bit2Byte AI Mentor Assistant
                </span>
                <span className="hidden items-center gap-1 rounded-full border border-blue-100 bg-blue-50/80 px-2 py-0.5 text-[11px] font-medium text-blue-600 sm:inline-flex">
                  <Sparkles size={11} />
                  AI Agent
                </span>
              </div>
              <p className="truncate text-xs text-slate-500">
                {pendingPayment
                  ? "Payment pending — click to complete your mentor booking"
                  : "Ask AI to match you with top DSA & C++ mentors or book a session..."}
              </p>
            </div>
          </div>

          {/* Right: Action CTA */}
          <div className="flex shrink-0 items-center gap-2">
            {pendingPayment && (
              <span className="hidden rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200 md:inline-block">
                Action Required
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors group-hover:bg-blue-600">
              <span>Launch Agent</span>
              <ChevronRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </button>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. EXPANDED STANDARD AI AGENT WORKSPACE
  // ---------------------------------------------------------------------------
  return (
    <div className="flex h-[calc(100vh-80px)] min-h-[540px] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-lg shadow-slate-200/50 transition-all duration-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-3.5 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
            <Bot size={21} />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
                Bit2Byte AI Assistant
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-100 bg-blue-50/80 px-2.5 py-0.5 text-[11px] font-medium text-blue-600">
                <Sparkles size={11} />
                Agent
              </span>
            </div>

            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Online • Mentor Discovery & Instant Booking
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
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <RotateCcw size={15} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            title="Minimize to bar"
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Minimize2 size={14} />
            <span className="hidden sm:inline">Minimize</span>
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 space-y-5 overflow-y-auto bg-gradient-to-b from-slate-50/60 to-white px-4 py-6 sm:px-6">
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
            <div className="ml-auto max-w-md overflow-hidden rounded-2xl border border-blue-200/80 bg-white shadow-md shadow-blue-900/5">
              <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50/80 to-indigo-50/50 px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Complete Your Booking
                    </h3>
                    <p className="text-xs text-slate-500">
                      Session reserved • Awaiting confirmation
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5">
                <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Session Fee
                  </span>

                  <span className="text-xl font-bold tracking-tight text-slate-900">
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
                    // Remove the pending payment card.
                    setPendingPayment(null);

                    // Show success only after backend verification.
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

                <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck size={13} className="text-emerald-500" />
                  <span>256-bit SSL encrypted checkout via Razorpay</span>
                </div>
              </div>
            </div>
          )}

          {/* Typing / Thinking Indicator */}
          {loading && (
            <div className="flex items-center gap-2.5 py-1">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Loader2 size={15} className="animate-spin" />
              </div>
              <span className="animate-pulse text-xs font-medium text-slate-500">
                Bit2Byte AI is analyzing your request...
              </span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Prompt Suggestions */}
      {messages.length === 1 && (
        <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Suggested Prompts
            </p>

            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={loading}
                  onClick={() => handleSend(suggestion)}
                  className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-2xs transition-all hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 disabled:opacity-50"
                >
                  <span>{suggestion}</span>
                  <ArrowUpRight
                    size={13}
                    className="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Command Input Dock */}
      <div className="border-t border-slate-200/80 bg-white p-3.5 sm:px-6 sm:py-4">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-2 shadow-2xs transition-all focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10">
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
              className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />

            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm transition-all hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}
            </button>
          </div>

          <p className="mt-2 text-center text-[11px] text-slate-400">
            Bit2Byte AI can make mistakes. Please verify mentor and session
            details before confirming payment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default BookingChat;