import musicImg from "@/assets/event-music.jpg";
import techImg from "@/assets/event-tech.jpg";
import foodImg from "@/assets/event-food.jpg";
import artImg from "@/assets/event-art.jpg";
import sportsImg from "@/assets/event-sports.jpg";
import comedyImg from "@/assets/event-comedy.jpg";

// Map seeded slugs to bundled local images
const seedImages: Record<string, string> = {
  "midnight-symphony": musicImg,
  "future-stack-2026": techImg,
  "harvest-table": foodImg,
  "after-image": artImg,
  "skyline-derby": sportsImg,
  "late-night-laughs": comedyImg,
};

// Resolve image_url stored in DB to a usable URL.
// Seeded events use "/src/assets/..." sentinel paths — swap in the bundled URL.
export function resolveImage(slug: string, image_url: string): string {
  if (image_url.startsWith("http") || image_url.startsWith("data:")) return image_url;
  return seedImages[slug] ?? image_url;
}

export const CATEGORIES = ["Music", "Tech", "Food", "Art", "Sports", "Comedy"] as const;
export type EventCategory = (typeof CATEGORIES)[number];

export interface EventRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  event_date: string;
  event_time: string;
  location: string;
  city: string;
  price: number;
  image_url: string;
  description: string;
  capacity: number;
  sold: number;
}

export interface EventDisplay extends EventRecord {
  image: string;
}

export function withDisplayImage(e: EventRecord): EventDisplay {
  return { ...e, image: resolveImage(e.slug, e.image_url) };
}

export function getRemainingTickets(event: Pick<EventRecord, "capacity" | "sold">): number {
  return Math.max(0, event.capacity - event.sold);
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
