import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Calendar, MapPin } from "lucide-react";
import type { EventDisplay } from "@/lib/event-helpers";
import { formatDate, formatPrice } from "@/lib/event-helpers";

export function EventCard({ event, index = 0 }: { event: EventDisplay; index?: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="group"
    >
      <Link to="/events/$id" params={{ id: event.slug }} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
          <img
            src={event.image}
            alt={event.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
          <div className="absolute left-4 top-4">
            <span className="rounded-full bg-background/90 px-3 py-1 text-xs font-medium tracking-wide text-foreground backdrop-blur">
              {event.category}
            </span>
          </div>
          <div className="absolute bottom-4 left-4 right-4 text-background">
            <h3 className="font-display text-2xl leading-tight text-balance">{event.title}</h3>
            <div className="mt-3 flex items-center gap-4 text-xs text-background/80">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> {formatDate(event.event_date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> {event.city}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <p className="text-sm text-muted-foreground">{event.location}</p>
          <p className="font-display text-lg">
            {Number(event.price) === 0 ? "Free" : formatPrice(Number(event.price))}
          </p>
        </div>
      </Link>
      <div className="mt-4 flex items-center gap-3">
        <Link
          to="/events/$id"
          params={{ id: event.slug }}
          className="inline-flex flex-1 items-center justify-center rounded-full border border-border px-4 py-2.5 text-sm transition hover:border-foreground hover:bg-card"
        >
          View details
        </Link>
        <Link
          to="/booking/$id"
          params={{ id: event.slug }}
          className="inline-flex flex-1 items-center justify-center rounded-full bg-foreground px-4 py-2.5 text-sm text-background transition hover:bg-accent"
        >
          Book now
        </Link>
      </div>
    </motion.article>
  );
}
