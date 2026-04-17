import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, Users, ArrowLeft, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { supabase } from "@/integrations/supabase/client";
import {
  formatDate,
  formatPrice,
  getRemainingTickets,
  withDisplayImage,
  type EventDisplay,
  type EventRecord,
} from "@/lib/event-helpers";

export const Route = createFileRoute("/events/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Event — Event-pro` },
      { name: "description", content: `Reserve your tickets for ${params.id}.` },
    ],
  }),
  component: EventDetailPage,
});

function EventDetailPage() {
  const { id } = Route.useParams();
  const [event, setEvent] = useState<EventDisplay | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("events")
      .select("*")
      .eq("slug", id)
      .maybeSingle()
      .then(({ data }) => {
        setEvent(data ? withDisplayImage(data as EventRecord) : null);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-7xl px-6 py-32 text-center text-muted-foreground">
          Loading event…
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-3xl px-6 py-32 text-center">
          <h1 className="font-display text-5xl">Event not found</h1>
          <p className="mt-4 text-muted-foreground">
            That event may have ended or been removed from our catalog.
          </p>
          <Link
            to="/events"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm text-background"
          >
            <ArrowLeft className="h-4 w-4" /> Back to events
          </Link>
        </div>
        <SiteFooter />
      </div>
    );
  }

  const remaining = getRemainingTickets(event);
  const soldPct = Math.min(100, Math.round((event.sold / event.capacity) * 100));

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <article className="mx-auto max-w-7xl px-6 pt-10 pb-24 lg:px-10">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground link-underline"
        >
          <ArrowLeft className="h-4 w-4" /> All events
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="overflow-hidden rounded-3xl shadow-elegant">
              <img
                src={event.image}
                alt={event.title}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="mt-12">
              <h2 className="font-display text-3xl">About this event</h2>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
                {event.description}
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              {[
                { icon: Calendar, label: "Date", value: formatDate(event.event_date) },
                { icon: Clock, label: "Doors", value: event.event_time },
                { icon: MapPin, label: "Venue", value: `${event.location}, ${event.city}` },
                {
                  icon: Users,
                  label: "Availability",
                  value: `${remaining} of ${event.capacity} left`,
                },
              ].map((d) => (
                <div key={d.label} className="rounded-2xl border border-border bg-card p-5">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
                    <d.icon className="h-3.5 w-3.5" />
                    {d.label}
                  </div>
                  <div className="mt-2 font-display text-lg">{d.value}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <div className="sticky top-24 rounded-3xl border border-border bg-card p-8 shadow-soft">
              <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium tracking-wide text-accent">
                {event.category}
              </span>
              <h1 className="mt-4 font-display text-4xl text-balance leading-[1.05] md:text-5xl">
                {event.title}
              </h1>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-4xl">
                  {Number(event.price) === 0 ? "Free" : formatPrice(Number(event.price))}
                </span>
                {Number(event.price) > 0 && (
                  <span className="text-sm text-muted-foreground">/ ticket</span>
                )}
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{soldPct}% sold</span>
                  <span>{remaining} left</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${soldPct}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-accent"
                  />
                </div>
              </div>

              {remaining > 0 ? (
                <Link
                  to="/booking/$id"
                  params={{ id: event.slug }}
                  className="group mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-4 text-sm font-medium text-background transition-all hover:bg-accent"
                >
                  Book now
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              ) : (
                <button
                  disabled
                  className="mt-8 w-full cursor-not-allowed rounded-full bg-muted px-6 py-4 text-sm text-muted-foreground"
                >
                  Sold out
                </button>
              )}

              <p className="mt-4 text-center text-xs text-muted-foreground">
                Free cancellation up to 48 hours before the event.
              </p>
            </div>
          </motion.aside>
        </div>
      </article>

      <SiteFooter />
    </div>
  );
}
