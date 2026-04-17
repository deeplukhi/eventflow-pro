import musicImg from "@/assets/event-music.jpg";
import techImg from "@/assets/event-tech.jpg";
import foodImg from "@/assets/event-food.jpg";
import artImg from "@/assets/event-art.jpg";
import sportsImg from "@/assets/event-sports.jpg";
import comedyImg from "@/assets/event-comedy.jpg";

export type EventCategory = "Music" | "Tech" | "Food" | "Art" | "Sports" | "Comedy";

export interface EventItem {
  id: string;
  title: string;
  category: EventCategory;
  date: string; // ISO
  time: string;
  location: string;
  city: string;
  price: number;
  image: string;
  description: string;
  capacity: number;
  sold: number;
}

export interface Booking {
  id: string;
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  phone: string;
  tickets: number;
  total: number;
  createdAt: string;
}

const initialEvents: EventItem[] = [
  {
    id: "midnight-symphony",
    title: "Midnight Symphony",
    category: "Music",
    date: "2026-05-18",
    time: "20:00",
    location: "Royal Opera House",
    city: "Mumbai, Maharashtra",
    price: 4999,
    image: musicImg,
    description:
      "An immersive orchestral experience under amber stage lights. The Midnight Symphony reimagines classical pieces with modern electronic textures, performed by a 40-piece ensemble at Mumbai's historic Royal Opera House.",
    capacity: 1200,
    sold: 847,
  },
  {
    id: "future-stack-2026",
    title: "Future Stack 2026",
    category: "Tech",
    date: "2026-06-04",
    time: "09:30",
    location: "Bharat Mandapam Convention Centre",
    city: "New Delhi, Delhi",
    price: 12999,
    image: techImg,
    description:
      "Three days of talks, workshops, and demos from the people building the next generation of developer tools. Limited badges available — bring your laptop to New Delhi.",
    capacity: 800,
    sold: 612,
  },
  {
    id: "harvest-table",
    title: "Harvest Table: Chef's Series",
    category: "Food",
    date: "2026-05-02",
    time: "19:00",
    location: "The Leela Palace",
    city: "Bengaluru, Karnataka",
    price: 8999,
    image: foodImg,
    description:
      "A nine-course tasting menu by chef Amélie Rousseau, paired with biodynamic wines. Intimate setting, candlelit, twenty-four guests only, inside The Leela Palace.",
    capacity: 24,
    sold: 19,
  },
  {
    id: "after-image",
    title: "After Image — Gallery Opening",
    category: "Art",
    date: "2026-04-26",
    time: "18:30",
    location: "NGMA",
    city: "New Delhi, Delhi",
    price: 0,
    image: artImg,
    description:
      "Opening night of the After Image collection — twelve contemporary artists exploring memory, surface, and time. Complimentary entry at NGMA, RSVP required.",
    capacity: 300,
    sold: 187,
  },
  {
    id: "skyline-derby",
    title: "Skyline Derby Final",
    category: "Sports",
    date: "2026-07-12",
    time: "16:00",
    location: "Narendra Modi Stadium",
    city: "Ahmedabad, Gujarat",
    price: 6999,
    image: sportsImg,
    description:
      "The grand final under the Ahmedabad sky. Two undefeated teams, one trophy. Fireworks show after the match.",
    capacity: 25000,
    sold: 18420,
  },
  {
    id: "late-night-laughs",
    title: "Late Night Laughs",
    category: "Comedy",
    date: "2026-05-09",
    time: "22:00",
    location: "The Habitat",
    city: "Mumbai, Maharashtra",
    price: 3499,
    image: comedyImg,
    description:
      "Five comedians, one mic, zero filter. A late-night showcase featuring rising stars and surprise headliners in Mumbai. 18+.",
    capacity: 220,
    sold: 198,
  },
];

const STORAGE_EVENTS = "eb_events_v1";
const STORAGE_BOOKINGS = "eb_bookings_v1";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function getEvents(): EventItem[] {
  const stored = read<EventItem[] | null>(STORAGE_EVENTS, null);
  if (!stored) {
    write(STORAGE_EVENTS, initialEvents);
    return initialEvents;
  }
  // Re-hydrate images from imports if missing (in case bundled URLs changed)
  return stored.map((e) => {
    const seed = initialEvents.find((s) => s.id === e.id);
    return seed &&
      !e.image.startsWith("http") &&
      !e.image.startsWith("/") &&
      !e.image.startsWith("data:")
      ? { ...e, image: e.image || seed.image }
      : e;
  });
}

export function getEvent(id: string): EventItem | undefined {
  return getEvents().find((e) => e.id === id);
}

export function saveEvents(events: EventItem[]) {
  write(STORAGE_EVENTS, events);
}

export function upsertEvent(event: EventItem) {
  const events = getEvents();
  const idx = events.findIndex((e) => e.id === event.id);
  if (idx >= 0) events[idx] = event;
  else events.unshift(event);
  saveEvents(events);
}

export function deleteEvent(id: string) {
  saveEvents(getEvents().filter((e) => e.id !== id));
}

export function getBookings(): Booking[] {
  return read<Booking[]>(STORAGE_BOOKINGS, []);
}

export function addBooking(b: Omit<Booking, "id" | "createdAt">): Booking {
  const booking: Booking = {
    ...b,
    id: `bk_${Math.random().toString(36).slice(2, 10)}`,
    createdAt: new Date().toISOString(),
  };
  const all = getBookings();
  all.unshift(booking);
  write(STORAGE_BOOKINGS, all);
  // Increment sold count
  const events = getEvents();
  const idx = events.findIndex((e) => e.id === b.eventId);
  if (idx >= 0) {
    events[idx] = { ...events[idx], sold: events[idx].sold + b.tickets };
    saveEvents(events);
  }
  return booking;
}

export function getBooking(id: string): Booking | undefined {
  return getBookings().find((b) => b.id === id);
}

export const CATEGORIES: EventCategory[] = ["Music", "Tech", "Food", "Art", "Sports", "Comedy"];

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
