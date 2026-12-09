export function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="visually-hidden fixed left-4 top-4 z-[var(--z-modal)] inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-ink-inverse)] shadow-[var(--shadow-drawer)]"
    >
      Skip to main content
    </a>
  );
}
