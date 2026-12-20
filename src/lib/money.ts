export function euros(cents: number, lang = "fr"): string {
  return new Intl.NumberFormat(lang === "fr" ? "fr-LU" : "en-GB", { style: "currency", currency: "EUR" }).format(cents / 100);
}

/** VAT contained in a VAT-inclusive amount. */
export function vatIncluded(totalCents: number, rate: number): number {
  if (!rate) return 0;
  return Math.round(totalCents - totalCents / (1 + rate / 100));
}
