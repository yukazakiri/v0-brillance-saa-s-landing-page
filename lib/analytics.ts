type MatomoWindow = Window & {
  _paq?: unknown[][];
};

export function trackEvent(
  category: string,
  action: string,
  name?: string,
  value?: number,
): void {
  if (typeof window === "undefined") return;
  const paq = (window as MatomoWindow)._paq;
  if (!Array.isArray(paq)) return;

  const args: unknown[] = ["trackEvent", category, action];
  if (name !== undefined) args.push(name);
  if (value !== undefined) args.push(value);
  paq.push(args);
}
