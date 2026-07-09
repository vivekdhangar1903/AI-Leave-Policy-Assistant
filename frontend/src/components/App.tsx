import { Layout } from "./Layout";
import { ChatWindow } from "./ChatWindow";
import { BookOpen, CheckCircle2, XCircle } from "lucide-react";
import React from "react";

const CAPABILITIES = [
  "Annual & casual leave entitlements",
  "Sick leave procedures",
  "Maternity / paternity leave",
  "Leave carry-forward rules",
  "Application processes",
  "Encashment policies",
];

const LIMITATIONS = [
  "Cannot check your personal leave balance",
  "Cannot access HRMS",
  "Cannot answer payroll/salary questions",
];

/**
 * Main App Layout component for the Leave Policy Assistant.
 * This encapsulates the entire chat page experience.
 */
export function App() {
  return (
    <Layout>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[300px_1fr]">
        <aside className="glass h-fit rounded-2xl p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)] text-[color:var(--primary-foreground)] shadow-[var(--shadow-mint)]">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-base font-semibold leading-tight">Leave Policy</p>
              <p className="text-xs text-muted-foreground">Assistant</p>
            </div>
          </div>

          <Section title="About">
            <p className="text-sm leading-relaxed text-muted-foreground">
              This AI assistant answers questions strictly from your organisation's official HR
              leave policy documents. It will not guess or fabricate policy rules.
            </p>
          </Section>

          <Section title="Capabilities">
            <ul className="space-y-2">
              {CAPABILITIES.map((c) => (
                <li key={c} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-foreground/85">{c}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Limitations">
            <ul className="space-y-2">
              {LIMITATIONS.map((c) => (
                <li key={c} className="flex items-start gap-2 text-sm">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="text-muted-foreground">{c}</span>
                </li>
              ))}
            </ul>
          </Section>
        </aside>

        <div>
          <header className="mb-5">
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Leave Policy Assistant
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Ask about your organisation's leave rules
            </p>
          </header>

          <ChatWindow />
        </div>
      </div>
    </Layout>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </h3>
      {children}
    </div>
  );
}
