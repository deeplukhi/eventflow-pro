import { Link } from "@tanstack/react-router";
import { Ticket } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-border/60 bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-background text-foreground">
                <Ticket className="h-4 w-4" />
              </div>
              <span className="font-display text-xl">Event-pro</span>
            </div>
            <p className="mt-4 max-w-sm text-sm text-background/60">
              A curated platform for unforgettable evenings. Music, art, food, ideas — booked in two
              taps.
            </p>
          </div>
          <div>
            <h4 className="font-display text-sm uppercase tracking-widest text-background/50">
              Explore
            </h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link to="/events" className="link-underline">
                  All events
                </Link>
              </li>
              <li>
                <Link to="/contact" className="link-underline">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/account" className="link-underline">
                  My bookings
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-sm uppercase tracking-widest text-background/50">
              Contact
            </h4>
            <ul className="mt-4 space-y-2 text-sm text-background/70">
              <li>
                <a href="mailto:eventpro@gmail.com" className="link-underline">
                  eventpro@gmail.com
                </a>
              </li>
              <li>
                <a href="tel:+918460908591" className="link-underline">
                  +91 8460908591
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-background/10 pt-6 text-xs text-background/40 md:flex-row">
          <p>© {new Date().getFullYear()} Event-pro Events. A university capstone project.</p>
          <p>Designed with intention.</p>
        </div>
      </div>
    </footer>
  );
}
