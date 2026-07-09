import { createFileRoute } from "@tanstack/react-router";
import { App } from "@/components/App";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "Assistant — LeavePolicy AI" },
      { name: "description", content: "Chat with the Leave Policy Assistant to get instant answers." },
      { property: "og:title", content: "Assistant — LeavePolicy AI" },
      { property: "og:description", content: "Chat with the Leave Policy Assistant." },
    ],
  }),
  component: App,
});
