import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Zap, BookOpen } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LeavePolicy AI — Instant answers on company leave policies" },
      {
        name: "description",
        content:
          "Ask natural questions about leave policies and get instant, accurate answers from your AI assistant.",
      },
      { property: "og:title", content: "LeavePolicy AI" },
      {
        property: "og:description",
        content: "Instant answers on company leave policies, powered by AI.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <Layout>
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-foreground/80">
              <Zap className="h-3 w-3 text-primary" /> Powered by AI
            </span>
            <h1 className="mt-6 text-balance font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">
              Your leave policy,{" "}
              <em className="not-italic bg-[image:linear-gradient(135deg,oklch(0.35_0.08_200),oklch(0.5_0.12_180))] bg-clip-text text-transparent">
                answered instantly
              </em>
            </h1>
            <p className="mt-6 text-lg text-foreground/75 sm:text-xl">
              Stop digging through PDFs. Ask questions in plain English and get clear,
              policy-grounded answers in seconds.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-[image:var(--gradient-primary)] text-foreground shadow-[var(--shadow-mint)] hover:brightness-105 hover:shadow-[var(--shadow-elegant)] transition-all"
              >
                <Link to="/assistant">
                  Start chatting <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full glass border-[color:var(--glass-border)] text-foreground hover:bg-white/60"
              >
                <Link to="/about">Learn more</Link>
              </Button>
            </div>
          </div>

          <div className="mx-auto mt-20 grid max-w-4xl gap-6 sm:grid-cols-3">
            {[
              { icon: Zap, title: "Instant answers", desc: "Sub-second responses to common policy questions." },
              { icon: ShieldCheck, title: "Grounded & accurate", desc: "Answers cite your official policy documents." },
              { icon: BookOpen, title: "Always available", desc: "24/7 self-serve for the whole organization." },
            ].map((f) => (
              <div
                key={f.title}
                className="glass rounded-2xl p-6 text-left transition-transform hover:-translate-y-1 hover:shadow-[var(--shadow-elegant)]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)] text-foreground shadow-[var(--shadow-mint)]">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-foreground/70">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
