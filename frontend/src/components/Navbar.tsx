import { Link } from "@tanstack/react-router";
import { MessageSquareText } from "lucide-react";

const links = [
  { to: "/", label: "Home" },
  { to: "/assistant", label: "Assistant" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full glass-nav">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[image:var(--gradient-primary)] text-[color:var(--primary-foreground)] shadow-[var(--shadow-mint)]">
            <MessageSquareText className="h-4 w-4" />
          </span>
          <span>LeavePolicy AI</span>
        </Link>
        <ul className="flex items-center gap-1 sm:gap-2">
          {links.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                activeProps={{ className: "bg-white/10 text-foreground" }}
                activeOptions={{ exact: l.to === "/" }}
                className="rounded-full px-3 py-2 text-sm font-medium text-foreground/70 transition-all hover:bg-white/10 hover:text-foreground"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
