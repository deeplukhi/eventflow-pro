import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Check, Calendar, MapPin, Mail, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getBooking, getEvent, formatDate } from "@/lib/events-store";

export const Route = createFileRoute("/success/$id")({
  loader: ({ params }) => {
    const booking = getBooking(params.id);
    if (!booking) throw notFound();
    const event = getEvent(booking.eventId);
    return { booking, event };
  },
  head: () => ({
    meta: [{ title: "Booking confirmed — Lumière" }],
  }),
  component: SuccessPage,
});

function SuccessPage() {
  const { booking, event } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="mx-auto max-w-3xl px-6 py-20 text-center lg:py-28">
        <motion.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-accent text-accent-foreground shadow-elegant"
        >
          <Check className="h-9 w-9" strokeWidth={3} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8 font-display text-5xl text-balance md:text-7xl"
        >
          You're in.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-5 text-lg text-muted-foreground"
        >
          Booking <span className="font-mono text-foreground">{booking.id}</span> confirmed. We've
          sent a confirmation to{" "}
          <span className="text-foreground">{booking.email}</span>.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 overflow-hidden rounded-3xl border border-border bg-card text-left shadow-soft"
        >
          {event && (
            <img src={event.image} alt={event.eventTitle} className="aspect-[5/2] w-full object-cover" />
          )}
          <div className="p-8">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Your reservation</p>
            <h2 className="mt-2 font-display text-3xl">{booking.eventTitle}</h2>

            {event && (
              <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> {formatDate(event.date)} · {event.time}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> {event.location}, {event.city}
                </span>
              </div>
            )}

            <div className="mt-6 grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
              <Stat label="Guest" value={booking.name} />
              <Stat label="Tickets" value={String(booking.tickets)} />
              <Stat
                label="Total paid"
                value={booking.total === 0 ? "Free" : `$${booking.total.toFixed(2)}`}
              />
            </div>

            <div className="mt-8 flex items-center gap-2 rounded-2xl bg-secondary p-4 text-sm text-muted-foreground">
              <Mail className="h-4 w-4 shrink-0" />
              Tickets will appear in your inbox within a minute. Check spam if you don't see them.
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-10 flex flex-wrap justify-center gap-4"
        >
          <Link
            to="/events"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm text-background transition hover:bg-accent"
          >
            Browse more events <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm transition hover:bg-card"
          >
            Back home
          </Link>
        </motion.div>
      </section>

      <SiteFooter />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-lg">{value}</div>
    </div>
  );
}
