import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Star } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventCard } from "@/components/event-card";
import {
  CATEGORIES,
  withDisplayImage,
  type EventDisplay,
  type EventRecord,
} from "@/lib/event-helpers";
import { supabase } from "@/integrations/supabase/client";
import heroImg from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Event-pro — Curated Events & Booking" },
      {
        name: "description",
        content:
          "Discover and book unforgettable events. Music, tech, food, art, sports, and comedy — all in one curated platform.",
      },
      { property: "og:title", content: "Event-pro — Curated Events & Booking" },
      {
        property: "og:description",
        content: "Discover and book unforgettable events curated for you.",
      },
    ],
  }),
  component: HomePage,
});

const testimonials = [
  {
    quote:
      "The booking flow felt like reading a magazine. I've never been more excited to attend a tech conference.",
    name: "Iman Okafor",
    role: "Designer, Studio Field",
  },
  {
    quote:
      "We sold out our chef's series in 36 hours. Event-pro's curation brings exactly the right audience.",
    name: "Chef Amélie Rousseau",
    role: "Maison Lune",
  },
  {
    quote: "Beautifully built. It's the only events app I've kept on my home screen.",
    name: "Marcus Lee",
    role: "Music journalist",
  },
];

function HomePage() {
  const [featured, setFeatured] = useState<EventDisplay[]>([]);

  useEffect(() => {
    supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: true })
      .limit(4)
      .then(({ data }) => {
        if (data) setFeatured((data as EventRecord[]).map(withDisplayImage));
      });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 pt-12 pb-24 lg:grid-cols-12 lg:gap-8 lg:px-10 lg:pt-20 lg:pb-32">
          <div className="lg:col-span-6 lg:pt-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs tracking-wide text-muted-foreground"
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Spring 2026 collection — now open
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="mt-6 font-display text-5xl leading-[0.95] tracking-tight text-balance md:text-7xl lg:text-8xl"
            >
              Evenings
              <br />
              worth <em className="italic text-accent">remembering</em>.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground"
            >
              A small, curated catalog of music, ideas, and tables worth saving room for. Book in
              two taps. Show up. Be moved.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/events"
                className="group inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background transition-all hover:bg-accent"
              >
                Browse the season
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/events" className="text-sm text-foreground link-underline">
                Or jump to tonight →
              </Link>
            </motion.div>

            <div className="mt-14 grid grid-cols-3 gap-6 border-t border-border pt-8">
              {[
                { v: "120+", l: "Curated events" },
                { v: "38k", l: "Tickets booked" },
                { v: "4.9★", l: "Avg. rating" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="font-display text-3xl">{s.v}</div>
                  <div className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="relative lg:col-span-6"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-elegant grain">
              <img
                src={heroImg}
                alt="Concert hall under coral stage lights"
                width={1600}
                height={1200}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/60 to-transparent p-8">
                <div className="rounded-2xl bg-background/90 p-5 backdrop-blur-md">
                  <p className="text-xs uppercase tracking-widest text-accent">Tonight</p>
                  <p className="mt-1 font-display text-xl">Midnight Symphony</p>
                  <p className="mt-1 text-xs text-muted-foreground">Royal Opera House · 8:00 PM</p>
                </div>
              </div>
            </div>
            <div className="absolute -left-6 -top-6 hidden h-24 w-24 rounded-full bg-accent md:block" />
          </motion.div>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <span className="text-xs uppercase tracking-widest text-muted-foreground">
              Categories
            </span>
            {CATEGORIES.map((c) => (
              <Link
                key={c}
                to="/events"
                search={{ q: "", category: c }}
                className="font-display text-2xl transition-colors hover:text-accent md:text-3xl"
              >
                {c}.
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Featured this week
            </p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Hand-picked, never noisy.</h2>
          </div>
          <Link
            to="/events"
            className="hidden shrink-0 text-sm text-foreground link-underline md:inline-block"
          >
            View all events →
          </Link>
        </div>

        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((e, i) => (
            <EventCard key={e.id} event={e} index={i} />
          ))}
        </div>
      </section>

      <section className="bg-foreground text-background">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <p className="text-xs uppercase tracking-widest text-background/50">Said about us</p>
          <h2 className="mt-3 max-w-3xl font-display text-4xl text-balance md:text-6xl">
            A platform that treats events like editorial.
          </h2>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.figure
                key={t.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="border-t border-background/20 pt-6"
              >
                <div className="flex gap-1 text-accent">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <Star key={k} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 font-display text-xl leading-snug text-balance">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-6 text-sm">
                  <div className="text-background">{t.name}</div>
                  <div className="text-background/50">{t.role}</div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
        <div className="relative overflow-hidden rounded-3xl bg-card p-10 shadow-elegant md:p-20">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <h2 className="font-display text-4xl text-balance md:text-6xl">
                Your next favorite night is one tap away.
              </h2>
              <p className="mt-6 max-w-md text-muted-foreground">
                Build a season worth talking about. Discover events selected by people who actually
                go to them.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 md:justify-end">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background transition-all hover:bg-accent"
              >
                Explore events
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/auth"
                search={{ redirect: "/events", mode: "signup" }}
                className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 text-sm font-medium transition-all hover:bg-card"
              >
                Create account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
