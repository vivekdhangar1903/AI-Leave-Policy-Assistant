import { createFileRoute } from "@tanstack/react-router";
import { useState, FormEvent } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Support — LeavePolicy AI" },
      { name: "description", content: "Get in touch with the LeavePolicy AI team for feedback or support." },
      { property: "og:title", content: "Contact & Support — LeavePolicy AI" },
      { property: "og:description", content: "Send us feedback or ask for help." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      toast.success("Thanks! We'll get back to you soon.");
      setForm({ name: "", email: "", message: "" });
      setSubmitting(false);
    }, 600);
  };

  return (
    <Layout>
      <Toaster />
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Contact & Support</h1>
        <p className="mt-3 text-muted-foreground">Have feedback or a question? We'd love to hear from you.</p>

        <form onSubmit={onSubmit} className="glass mt-8 space-y-5 rounded-2xl p-6 shadow-[var(--shadow-elegant)]">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea id="message" rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>
          <Button type="submit" disabled={submitting} className="w-full rounded-full bg-[image:var(--gradient-primary)] text-foreground shadow-[var(--shadow-mint)] hover:brightness-105">
            {submitting ? "Sending…" : "Send message"}
          </Button>
        </form>
      </div>
    </Layout>
  );
}
