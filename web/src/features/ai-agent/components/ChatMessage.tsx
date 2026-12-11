import { useState } from "react";
import { Bot, Check, Copy, Sparkles } from "lucide-react";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
}

const ChatMessage = ({ role, content }: ChatMessageProps) => {
  const [copied, setCopied] = useState(false);
  const isUser = role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  if (isUser) {
    return (
      <div className="flex w-full justify-end">
        <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-gradient-to-br from-blue-600 to-indigo-600 px-4 py-3 text-white shadow-sm sm:max-w-[75%]">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {content}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex w-full items-start gap-3">
      {/* Assistant Avatar */}
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-2xs">
        <Bot size={16} />
      </div>

      {/* Assistant Content Column */}
      <div className="min-w-0 max-w-[85%] flex-1 sm:max-w-[78%]">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-800">
              Bit2Byte AI
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-600">
              <Sparkles size={9} />
              Agent
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            title="Copy message"
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-400 opacity-0 transition-all hover:bg-slate-100 hover:text-slate-700 group-hover:opacity-100 focus:opacity-100"
          >
            {copied ? (
              <>
                <Check size={12} className="text-emerald-600" />
                <span className="text-emerald-600">Copied</span>
              </>
            ) : (
              <>
                <Copy size={12} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="rounded-2xl rounded-tl-sm border border-slate-200/90 bg-white px-4 py-3 text-slate-700 shadow-2xs">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {content}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;