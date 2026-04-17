import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Ticket as TicketIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import {
  formatDate,
  resolveImage,
} from "@/lib/event-helpers";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [{ title: "My bookings — Lumière" }],
  }),
  component: AccountPage,
});

interface BookingWithEvent {
  id: string;
  tickets: number;
  total: number;
  created_at: string;
  guest_name: string;
  events: {
    slug: string;
    title: string;
    category: string;
    event_date: string;
    event_time: string;
    location: string;
    city: string;
    image_url: string;
  } | null;
}

function AccountPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate({
        to: "/auth",
        search: { redirect: "/account", mode: "signin" },
        replace: true,
      });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("bookings")
      .select(
        "id, tickets, total, created_at, guest_name, events ( slug, title, category, event_date, event_time, location, city, image_url )",
      )
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setBookings((data as unknown as BookingWithEvent[]) ?? []);
        setLoading(false);
      });
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-7xl px-6 py-32 text-center text-muted-foreground">
          Loading…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="mx-auto max-w-5xl px-6 pt-12 pb-24 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-xs uppercase tracking-widest text-muted-foreground">My account</p>
          <h1 className="mt-3 font-display text-5xl md:text-6xl">
            Hello, {profile?.full_name?.split(" ")[0] || "there"}.
          </h1>
          <p className="mt-3 text-muted-foreground">{user.email}</p>
        </motion.div>

        <div className="mt-12">
          <h2 className="font-display text-2xl">Your bookings</h2>

          {loading ? (
            <p className="mt-6 text-sm text-muted-foreground">Loading bookings…</p>
          ) : bookings.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-border bg-card p-12 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent/10 text-accent">
                <TicketIcon className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-2xl">No bookings yet.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                When you reserve tickets, they'll show up here.
              </p>
              <Link
                to="/events"
                className="mt-6 inline-block rounded-full bg-foreground px-6 py-3 text-sm text-background hover:bg-accent"
              >
                Browse events
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-5">
              {bookings.map((b, i) => (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="grid gap-4 overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-[180px_1fr]"
                >
                  {b.events && (
                    <img
                      src={resolveImage(b.events.slug, b.events.image_url)}
                      alt={b.events.title}
                      className="aspect-[5/3] h-full w-full object-cover sm:aspect-auto"
                    />
                  )}
                  <div className="flex flex-col justify-between gap-4 p-5 sm:p-6">
                    <div>
                      <span className="rounded-full bg-accent/10 px-3 py-1 text-xs text-accent">
                        {b.events?.category ?? "Event"}
                      </span>
                      <h3 className="mt-2 font-display text-2xl">
                        {b.events?.title ?? "Event"}
                      </h3>
                      {b.events && (
                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" />{" "}
                            {formatDate(b.events.event_date)} · {b.events.event_time}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5" /> {b.events.location},{" "}
                            {b.events.city}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-sm">
                      <span className="text-muted-foreground">
                        {b.tickets} ticket{b.tickets > 1 ? "s" : ""} ·{" "}
                        <span className="font-mono text-foreground">{b.id.slice(0, 8)}</span>
                      </span>
                      <span className="font-display text-lg">
                        {Number(b.total) === 0 ? "Free" : `$${Number(b.total).toFixed(2)}`}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
