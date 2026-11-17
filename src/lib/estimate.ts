/**
 * Sample quote pricing. These are placeholder numbers shown on the "Get a quote" page —
 * change the rates here and the estimate screen updates everywhere.
 */
export type QuoteEvent = "weddings" | "corporate" | "university" | "private";

export const QUOTE_EVENTS: { id: QuoteEvent; label: string; hint: string; rate: number }[] = [
  { id: "weddings", label: "Wedding", hint: "Ceremony, reception, the last dance", rate: 250 },
  { id: "corporate", label: "Corporate event", hint: "Launches, galas, holiday parties", rate: 275 },
  { id: "university", label: "University club event", hint: "Formals, socials, cultural nights", rate: 175 },
  { id: "private", label: "Private event", hint: "Birthdays, showers, anniversaries", rate: 200 },
];

export const HOUR_OPTIONS = [2, 3, 4, 5, 6, 8] as const;

export const INCLUDED = [
  "Walnut booth, pro camera & studio lighting",
  "Friendly on-site attendant",
  "Custom print design for your event",
  "Unlimited prints + online gallery",
];

export function estimate(kind: QuoteEvent, hours: number) {
  const rate = QUOTE_EVENTS.find((e) => e.id === kind)?.rate ?? 0;
  return { rate, hours, total: rate * hours };
}

export const formatCAD = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);
