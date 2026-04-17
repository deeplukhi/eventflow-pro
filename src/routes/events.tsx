import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { motion } from "framer-motion";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventCard } from "@/components/event-card";
import {
  CATEGORIES,
  withDisplayImage,
  type EventCategory,
  type EventDisplay,
  type EventRecord,
} from "@/lib/event-helpers";
import { supabase } from "@/integrations/supabase/client";

interface EventsSearch {
  q: string;
  category: EventCategory | "";
}

export const Route = createFileRoute("/events")({
  validateSearch: (search: Record<string, unknown>): EventsSearch => ({
    q: typeof search.q === "string" ? search.q : "",
    category:
      typeof search.category === "string" &&
      (CATEGORIES as readonly string[]).includes(search.category)
        ? (search.category as EventCategory)
        : "",
  }),
  head: () => ({
    meta: [
      { title: "All Events — Event-pro" },
      {
        name: "description",
        content: "Browse all curated events. Filter by category, search by name or city.",
      },
      { property: "og:title", content: "All Events — Event-pro" },
      {
        property: "og:description",
        content: "Browse all curated events on Event-pro.",
      },
    ],
  }),
  component: EventsPage,
});

function EventsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState(search.q);
  const [allEvents, setAllEvents] = useState<EventDisplay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: true })
      .then(({ data }) => {
        if (data) setAllEvents((data as EventRecord[]).map(withDisplayImage));
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return allEvents.filter((e) => {
      const matchTerm =
        !term ||
        e.title.toLowerCase().includes(term) ||
        e.city.toLowerCase().includes(term) ||
        e.location.toLowerCase().includes(term);
      const matchCat = !search.category || e.category === search.category;
      return matchTerm && matchCat;
    });
  }, [allEvents, q, search.category]);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              The full catalog
            </p>
            <h1 className="mt-3 font-display text-5xl text-balance md:text-7xl">
              Find your next night out.
            </h1>
          </motion.div>

          <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => {
                  const value = e.target.value;
                  setQ(value);
                  navigate({
                    search: (prev: EventsSearch) => ({ ...prev, q: value }),
                    replace: true,
                  });
                }}
                placeholder="Search by event, city or venue…"
                className="w-full rounded-full border border-border bg-background py-3.5 pl-11 pr-5 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={() =>
                navigate({
                  search: (p: EventsSearch) => ({ ...p, category: "" as const }),
                  replace: true,
                })
              }
              className={`rounded-full px-4 py-2 text-xs tracking-wide transition ${
                !search.category
                  ? "bg-foreground text-background"
                  : "border border-border bg-background hover:border-foreground"
              }`}
            >
              All
            </button>
            {CATEGORIES.map((c) => {
              const active = search.category === c;
              return (
                <button
                  key={c}
                  onClick={() =>
                    navigate({
                      search: (p: EventsSearch) => ({ ...p, category: active ? "" : c }),
                      replace: true,
                    })
                  }
                  className={`rounded-full px-4 py-2 text-xs tracking-wide transition ${
                    active
                      ? "bg-foreground text-background"
                      : "border border-border bg-background hover:border-foreground"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading events…</p>
        ) : (
          <>
            <p className="mb-8 text-sm text-muted-foreground">
              {filtered.length} event{filtered.length === 1 ? "" : "s"} found
            </p>

            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card p-12 text-center">
                <p className="font-display text-2xl">No events match your search.</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try a different keyword or clear your filters.
                </p>
                <Link
                  to="/events"
                  search={{ q: "", category: "" }}
                  className="mt-6 inline-block text-sm link-underline"
                >
                  Reset filters →
                </Link>
              </div>
            ) : (
              <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((e, i) => (
                  <EventCard key={e.id} event={e} index={i} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
