export function Footer() {
  return (
    <footer className="mt-12 border-t border-[color:var(--glass-border)] bg-black/30 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-foreground/70 sm:flex-row sm:px-6">
        <p>© {new Date().getFullYear()} LeavePolicy AI. Crafted with care.</p>
        <p>Built for HR teams and employees.</p>
      </div>
    </footer>
  );
}
