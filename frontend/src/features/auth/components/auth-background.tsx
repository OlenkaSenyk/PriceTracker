export function AuthBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-24 top-1/4 size-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -right-24 bottom-1/4 size-72 rounded-full bg-primary/10 blur-3xl" />
    </div>
  );
}
