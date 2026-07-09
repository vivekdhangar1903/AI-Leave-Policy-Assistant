import { useState, FormEvent, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function InputBox({ onSend, disabled }: Props) {
  const [value, setValue] = useState("");

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <form onSubmit={submit} className="flex items-end gap-2 border-t border-[color:var(--glass-border)] bg-black/30 p-3 sm:p-4">
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Ask about leave policies… (Enter to send, Shift+Enter for new line)"
        rows={1}
        className="max-h-40 min-h-[44px] resize-none rounded-xl border-[color:var(--glass-border)] bg-black/30 text-foreground placeholder:text-muted-foreground"
        disabled={disabled}
      />
      <Button
        type="submit"
        disabled={disabled || !value.trim()}
        size="icon"
        className="h-11 w-11 shrink-0 rounded-full bg-[image:var(--gradient-primary)] text-[color:var(--primary-foreground)] shadow-[var(--shadow-mint)] hover:brightness-110"
      >
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}
