import { Markdown } from "@/lib/markdown";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
}

export function ChatMessage({ role, content }: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div className={`py-8 ${isUser ? "" : "bg-secondary/50"}`}>
      <div className="max-w-3xl mx-auto px-4 flex gap-6">
        <div className="shrink-0 mt-1">
          {isUser ? (
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
              <span className="text-xs font-mono text-primary font-bold">U</span>
            </div>
          ) : (
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
              <div className="w-2 h-2 bg-primary-foreground rounded-full shadow-[0_0_8px_rgba(0,255,170,0.8)]" />
            </div>
          )}
        </div>
        <div className="flex-1 space-y-2 min-w-0">
          <div className="font-mono text-xs text-muted-foreground uppercase tracking-wider mb-1">
            {isUser ? "USER" : "LUMINA"}
          </div>
          <div className="text-[15px] leading-relaxed">
            {isUser ? (
              <div className="whitespace-pre-wrap">{content}</div>
            ) : (
              <Markdown content={content} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
