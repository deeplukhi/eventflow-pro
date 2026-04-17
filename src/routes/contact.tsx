import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Mail, Phone, ArrowRight, Clock3 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [{ title: "Contact — Event-pro" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-6 py-18 lg:px-10 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Contact</p>
            <h1 className="mt-3 font-display text-5xl text-balance md:text-7xl">
              Let&apos;s talk about your next event.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
              Reach Event Pro directly for event queries, booking help, partnerships, or support.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-3xl border border-border bg-card p-8 shadow-soft md:p-10"
          >
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Reach us directly
            </p>
            <div className="mt-8 grid gap-5">
              <ContactCard
                icon={Mail}
                label="Gmail"
                value="eventpro@gmail.com"
                href="mailto:eventpro@gmail.com"
              />
              <ContactCard
                icon={Phone}
                label="Mobile"
                value="+91 8460908591"
                href="tel:+918460908591"
              />
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="mailto:eventpro@gmail.com"
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm text-background transition hover:bg-accent"
              >
                Send email <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="tel:+918460908591"
                className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm transition hover:bg-card"
              >
                Call now
              </a>
            </div>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-3xl border border-border bg-background p-8 shadow-soft md:p-10"
          >
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Availability</p>
            <h2 className="mt-3 font-display text-3xl">
              Support that stays close to the booking flow.
            </h2>
            <div className="mt-8 space-y-5 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <p>Use this page for ticket issues, event updates, and general booking support.</p>
              </div>
              <p>
                If you already booked tickets, you can also open your account page to review your
                reservations any time.
              </p>
            </div>

            <Link
              to="/account"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm transition hover:bg-card"
            >
              Open my bookings
            </Link>
          </motion.aside>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function ContactCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <a
      href={href}
      className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-background px-5 py-4 transition hover:border-foreground hover:bg-secondary"
    >
      <div className="flex items-center gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
          <p className="mt-1 font-medium text-foreground">{value}</p>
        </div>
      </div>
      <ArrowRight className="h-4 w-4 text-muted-foreground" />
    </a>
  );
}
