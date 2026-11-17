import wedding from "@/assets/wedding.jpg";
import weddingDetail from "@/assets/wedding-detail.jpg";
import corporate from "@/assets/corporate.jpg";
import corporateNetworking from "@/assets/corporate-networking.jpg";
import university from "@/assets/university.jpg";
import universityGroup from "@/assets/university-group.jpg";
import privateParty from "@/assets/private.jpg";
import privateBirthday from "@/assets/private-birthday.jpg";

export const STUDIO_NAME = "Halide & Co.";

export const NAV = [
  { to: "/about", label: "Story" },
  { to: "/services", label: "Events" },
  { to: "/portfolio", label: "Work" },
  { to: "/photobooth", label: "Photobooth" },
  { to: "/contact", label: "Book" },
] as const;

/** Viewfinder readouts shown per page — purely decorative camera settings. */
export const CAMERA_SETTINGS: Record<string, { lens: string; f: string; s: string; iso: string }> = {
  "/": { lens: "35mm", f: "f/1.8", s: "1/250", iso: "ISO 400" },
  "/about": { lens: "50mm", f: "f/1.4", s: "1/125", iso: "ISO 800" },
  "/services": { lens: "24mm", f: "f/2.8", s: "1/200", iso: "ISO 640" },
  "/portfolio": { lens: "85mm", f: "f/2.0", s: "1/500", iso: "ISO 200" },
  "/photobooth": { lens: "28mm", f: "f/5.6", s: "1/60", iso: "ISO 1600" },
  "/contact": { lens: "50mm", f: "f/4.0", s: "1/160", iso: "ISO 400" },
};

export type EventKind = "weddings" | "corporate" | "university" | "private";

export const EVENTS: {
  id: EventKind;
  index: string;
  title: string;
  short: string;
  tagline: string;
  description: string;
  coverage: string[];
  bestFor: string[];
  image: string;
  detail: string;
}[] = [
  {
    id: "weddings",
    index: "01",
    title: "Weddings",
    short: "Vows, veils & the last dance",
    tagline: "The whole day, told honestly.",
    description:
      "From the quiet nerves of getting ready to the chaos of the final song — we stay close, stay invisible, and catch the in-between moments you didn't know were happening.",
    coverage: ["Getting ready to grand exit", "Two photographers available", "Couple's portrait session", "Online gallery + heirloom prints"],
    bestFor: ["Elopements", "Full-day weddings", "Engagements", "Rehearsal dinners"],
    image: wedding,
    detail: weddingDetail,
  },
  {
    id: "corporate",
    index: "02",
    title: "Corporate",
    short: "Keynotes, launches & galas",
    tagline: "Your brand, in its best light.",
    description:
      "Conferences, product launches, holiday parties and headshot days. Fast turnaround, brand-ready edits, and a crew that knows when to step back from the stage.",
    coverage: ["Stage & keynote coverage", "Candid networking", "On-site headshot booth", "Next-day highlight selects"],
    bestFor: ["Conferences", "Launch events", "Galas", "Team offsites"],
    image: corporate,
    detail: corporateNetworking,
  },
  {
    id: "university",
    index: "03",
    title: "University Clubs",
    short: "Formals, socials & club nights",
    tagline: "The nights everyone talks about.",
    description:
      "Club formals, cultural nights, sports banquets and grad celebrations. Flash-heavy, high-energy coverage with student-friendly packages and galleries ready for socials.",
    coverage: ["Flash party coverage", "Group & exec portraits", "Social-ready edits in 72h", "Club-budget packages"],
    bestFor: ["Formals", "Cultural nights", "Banquets", "Grad parties"],
    image: university,
    detail: universityGroup,
  },
  {
    id: "private",
    index: "04",
    title: "Private Events",
    short: "Birthdays, dinners & milestones",
    tagline: "Small rooms. Big moments.",
    description:
      "Milestone birthdays, anniversaries, intimate dinners and family reunions. Warm, unobtrusive coverage that lets you be a guest at your own party.",
    coverage: ["Hourly coverage", "Candlelight-friendly shooting", "Family & group portraits", "Printed keepsake box"],
    bestFor: ["Birthdays", "Anniversaries", "Dinner parties", "Reunions"],
    image: privateParty,
    detail: privateBirthday,
  },
];

export const PORTFOLIO: { src: string; title: string; kind: EventKind; tall?: boolean }[] = [
  { src: wedding, title: "String lights, last light", kind: "weddings" },
  { src: universityGroup, title: "Outdoor club, golden hour", kind: "university", tall: true },
  { src: corporate, title: "Keynote, house lights down", kind: "corporate" },
  { src: privateBirthday, title: "Thirty, and counting", kind: "private", tall: true },
  { src: weddingDetail, title: "Wildflowers & gold", kind: "weddings", tall: true },
  { src: university, title: "Confetti at midnight", kind: "university" },
  { src: corporateNetworking, title: "The hallway conversation", kind: "corporate", tall: true },
  { src: privateParty, title: "A long table toast", kind: "private" },
];
