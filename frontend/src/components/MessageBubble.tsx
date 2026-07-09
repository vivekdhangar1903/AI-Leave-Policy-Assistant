import { cn } from "@/lib/utils";
import { Sparkles, User, AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";

export type Role = "user" | "assistant" | "error";

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  timestamp?: string;
}

// Lightweight inline markdown: **bold** and emoji passthrough
function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**") ? (
      <strong key={i} className="font-semibold text-foreground">
        {p.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

export function MessageBubble({
  message,
  onRetry,
}: {
  message: ChatMessage;
  onRetry?: () => void;
}) {
  const isUser = message.role === "user";
  const isError = message.role === "error";
  const time = message.timestamp || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className={cn("flex w-full gap-3", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
            isError
              ? "bg-destructive/10 text-destructive"
              : "bg-[image:var(--gradient-primary)] text-[color:var(--primary-foreground)] shadow-[var(--shadow-mint)]",
          )}
        >
          {isError ? <AlertCircle className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
        </div>
      )}
      <div className={cn("flex max-w-[78%] flex-col", isUser ? "items-end" : "items-start")}>
        <div
          className={cn(
            "whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed",
            isUser &&
              "rounded-br-sm bg-[image:var(--gradient-primary)] text-[color:var(--primary-foreground)] shadow-[var(--shadow-mint)]",
            !isUser &&
              !isError &&
              "rounded-bl-sm border border-[color:var(--glass-border)] bg-black/20 text-foreground",
            isError &&
              "rounded-bl-sm border border-destructive/30 bg-destructive/10 text-destructive",
          )}
        >
          {message.content.split("\n").map((line, i) => (
            <p key={i} className={i > 0 ? "mt-2" : ""}>
              {renderInline(line)}
            </p>
          ))}
          {isError && onRetry && (
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="h-7 gap-1.5 rounded-full border-destructive/30 bg-destructive/5 px-3 text-[11px] font-medium text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <RotateCcw className="h-3 w-3" /> Retry
              </Button>
            </div>
          )}
        </div>
        <span className="mt-1 px-1 text-[11px] text-muted-foreground">{time}</span>
      </div>
      {isUser && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[color:var(--glass-border)] bg-black/30 text-foreground">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
