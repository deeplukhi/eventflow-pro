import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, Users, ArrowLeft, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getEvent, formatDate } from "@/lib/events-store";

export const Route = createFileRoute("/events/$id")({
  loader: ({ params }) => {
    const event = getEvent(params.id);
    if (!event) throw notFound();
    return { event };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.event.title} — Lumière` },
          { name: "description", content: loaderData.event.description.slice(0, 155) },
          { property: "og:title", content: `${loaderData.event.title} — Lumière` },
          { property: "og:description", content: loaderData.event.description.slice(0, 155) },
          { property: "og:image", content: loaderData.event.image },
        ]
      : [],
  }),
  notFoundComponent: NotFound,
  component: EventDetailPage,
});

function NotFound() {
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

function EventDetailPage() {
  const { event } = Route.useLoaderData();
  const remaining = Math.max(0, event.capacity - event.sold);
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
                { icon: Calendar, label: "Date", value: formatDate(event.date) },
                { icon: Clock, label: "Doors", value: event.time },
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
                  {event.price === 0 ? "Free" : `$${event.price}`}
                </span>
                {event.price > 0 && (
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
                  params={{ id: event.id }}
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
