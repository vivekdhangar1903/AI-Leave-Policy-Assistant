import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — LeavePolicy AI" },
      { name: "description", content: "About the Leave Policy Query Assistant and how to use it." },
      { property: "og:title", content: "About — LeavePolicy AI" },
      { property: "og:description", content: "Learn how the Leave Policy Assistant works." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">About</h1>
        <p className="mt-4 text-muted-foreground">
          LeavePolicy AI is a conversational assistant that answers employee questions about
          company leave policies — from sick leave and casual leave to parental and sabbatical
          policies — using your organization's official documentation as its source of truth.
        </p>

        <h2 className="mt-10 text-xl font-semibold">How it works</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted-foreground">
          <li>You type a question in plain English.</li>
          <li>The assistant searches your policy documents for relevant context.</li>
          <li>An AI model returns a concise, grounded answer.</li>
        </ol>

        <h2 className="mt-10 text-xl font-semibold">Usage guidelines</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
          <li>Be specific — include leave type and timeframe when relevant.</li>
          <li>For sensitive HR matters, confirm with your HR partner.</li>
          <li>Answers reflect current policy snapshots and may evolve over time.</li>
        </ul>

        <h2 className="mt-10 text-xl font-semibold">Example</h2>
        <div className="glass mt-3 space-y-3 rounded-2xl p-5">
          <p className="text-sm"><span className="font-medium text-primary">You:</span> How many sick leaves do I get per year?</p>
          <p className="text-sm"><span className="font-medium">Assistant:</span> Full-time employees are entitled to 12 paid sick leaves per calendar year, accruing monthly. Unused sick leaves do not carry forward.</p>
        </div>
      </div>
    </Layout>
  );
}
