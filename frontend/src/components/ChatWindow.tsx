import { useEffect, useRef, useState } from "react";
import { MessageBubble, ChatMessage } from "./MessageBubble";
import { InputBox } from "./InputBox";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2, Sparkles, AlertTriangle } from "lucide-react";
import { queryAssistant, API_URL } from "@/utils/api";

const uid = () => Math.random().toString(36).slice(2, 10);

const SUGGESTIONS = [
  "How many days of annual leave am I entitled to?",
  "What is the process for applying for sick leave?",
  "Can I carry forward unused leaves to next year?",
  "What documents are required for medical leave?",
  "How is maternity leave calculated?",
  "What happens to my leave if I resign?",
];

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hello! I'm your **Leave Policy Assistant**. Ask me anything about your organisation's leave policies — annual leave, sick leave, maternity/paternity leave, and more.\n\n⚠️ I only answer from official policy documents. I won't guess or make things up.",
};

export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [loading, setLoading] = useState(false);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { id: uid(), role: "user", content: text }]);
    setLastQuestion(text);
    setLoading(true);
    try {
      const answer = await queryAssistant(text);
      setMessages((m) => [...m, { id: uid(), role: "assistant", content: answer }]);
    } catch (err) {
      let msg = err instanceof Error ? err.message : "Something went wrong";
      if (msg === "Failed to fetch") {
        msg = `Failed to connect to ${API_URL}. Please check if the backend is running and CORS is enabled if you are using an IP address.`;
      }
      setMessages((m) => [
        ...m,
        { id: uid(), role: "error", content: msg },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastQuestion) {
      // Remove the last error message before retrying
      setMessages((m) => {
        const last = m[m.length - 1];
        if (last.role === "error") {
          return m.slice(0, -1);
        }
        return m;
      });
      handleSend(lastQuestion);
    }
  };

  const clear = () => setMessages([WELCOME]);
  const showSuggestions = messages.length === 1 && !loading;

  return (
    <div className="glass flex h-[calc(100vh-14rem)] min-h-[520px] flex-col overflow-hidden rounded-2xl shadow-[var(--shadow-elegant)]">
      <div className="flex items-center justify-between border-b border-[color:var(--glass-border)] bg-black/20 px-4 py-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <AlertTriangle className="h-3.5 w-3.5 text-primary" />
          <span>Answers sourced exclusively from official HR policy documents</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={clear}
          disabled={messages.length <= 1}
          className="text-foreground/80 hover:bg-white/5 hover:text-foreground"
        >
          <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Clear
        </Button>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
        {messages.map((m, i) => (
          <MessageBubble
            key={m.id}
            message={m}
            onRetry={i === messages.length - 1 ? handleRetry : undefined}
          />
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Thinking…
          </div>
        )}

        {showSuggestions && (
          <div className="pt-2">
            <div className="mb-3 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> Try asking:
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => handleSend(s)} className="chip">
                  {s} <span className="text-primary">›</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <InputBox onSend={handleSend} disabled={loading} />
    </div>
  );
}
