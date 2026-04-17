import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Calendar, Lock, MapPin } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import {
  formatDate,
  formatPrice,
  getRemainingTickets,
  withDisplayImage,
  type EventDisplay,
  type EventRecord,
} from "@/lib/event-helpers";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20)
    .regex(/^[0-9 +()\-]+$/, "Only digits and + ( ) - allowed"),
  tickets: z.number().int().min(1, "At least 1 ticket").max(10, "Max 10 per booking"),
});

type FormValues = z.infer<typeof schema>;

const MAX_TICKETS_PER_BOOKING = 10;

export const Route = createFileRoute("/booking/$id")({
  head: () => ({
    meta: [{ title: "Book — Event-pro" }],
  }),
  component: BookingPage,
});

function BookingPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();

  const [event, setEvent] = useState<EventDisplay | null>(null);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", tickets: 1 },
  });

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

  // Pre-fill form once auth + profile load
  useEffect(() => {
    if (user) {
      reset({
        name: profile?.full_name || "",
        email: user.email || "",
        phone: profile?.phone || "",
        tickets: 1,
      });
    }
  }, [user, profile, reset]);

  const remaining = event ? getRemainingTickets(event) : 0;
  const maxTickets = Math.min(MAX_TICKETS_PER_BOOKING, remaining || MAX_TICKETS_PER_BOOKING);
  const isSoldOut = !!event && remaining === 0;
  const tickets = Number(watch("tickets")) || 1;
  const total = event ? tickets * Number(event.price) : 0;

  useEffect(() => {
    if (isSoldOut) return;
    if (tickets > maxTickets) {
      setValue("tickets", maxTickets, { shouldValidate: true });
    }
  }, [isSoldOut, maxTickets, setValue, tickets]);

  const onSubmit = async (values: FormValues) => {
    if (!event) return;
    if (!user) {
      navigate({
        to: "/auth",
        search: { redirect: `/booking/${id}`, mode: "signin" },
      });
      return;
    }
    if (isSoldOut) {
      toast.error("This event is sold out.");
      return;
    }
    if (values.tickets > maxTickets) {
      toast.error(
        maxTickets === 1
          ? "Only 1 ticket is still available."
          : `Only ${maxTickets} tickets are still available.`,
      );
      return;
    }

    const { data, error } = await supabase.rpc("book_event", {
      _event_id: event.id,
      _guest_name: values.name,
      _guest_email: values.email,
      _guest_phone: values.phone,
      _tickets: values.tickets,
    });

    if (error) {
      toast.error(getBookingErrorMessage(error.message));
      return;
    }

    toast.success("Booking confirmed!");
    navigate({ to: "/success/$id", params: { id: data as string } });
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-7xl px-6 py-32 text-center text-muted-foreground">
          Loading…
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
          <Link to="/events" className="mt-6 inline-block text-sm link-underline">
            ← Back to events
          </Link>
        </div>
      </div>
    );
  }

  if (isSoldOut) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <section className="mx-auto max-w-2xl px-6 py-24 lg:py-32">
          <Link
            to="/events/$id"
            params={{ id: event.slug }}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground link-underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to event
          </Link>
          <div className="mt-10 rounded-3xl border border-border bg-card p-8">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Availability update
            </p>
            <h1 className="mt-3 font-display text-4xl text-balance">This event is sold out.</h1>
            <p className="mt-4 text-sm text-muted-foreground">
              Tickets are no longer available for this date. Browse the rest of the catalog to find
              another event.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/events"
                className="rounded-full bg-foreground px-5 py-3 text-sm text-background hover:bg-accent"
              >
                Browse events
              </Link>
              <Link
                to="/account"
                className="rounded-full border border-border px-5 py-3 text-sm hover:bg-card"
              >
                View my bookings
              </Link>
            </div>
          </div>
        </section>
        <SiteFooter />
      </div>
    );
  }

  // Auth gate
  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <section className="mx-auto max-w-2xl px-6 py-24 text-center lg:py-32">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent/10 text-accent"
          >
            <Lock className="h-7 w-7" />
          </motion.div>
          <h1 className="mt-8 font-display text-5xl text-balance">Sign in to book.</h1>
          <p className="mt-5 text-muted-foreground">
            Create a free account in seconds — your tickets, history and reminders all live in one
            place.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to="/auth"
              search={{ redirect: `/booking/${id}`, mode: "signin" }}
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm text-background hover:bg-accent"
            >
              Sign in
            </Link>
            <Link
              to="/auth"
              search={{ redirect: `/booking/${id}`, mode: "signup" }}
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm hover:bg-card"
            >
              Create account
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="mx-auto max-w-6xl px-6 pt-10 pb-24 lg:px-10">
        <Link
          to="/events/$id"
          params={{ id: event.slug }}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground link-underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to event
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Reserve your seats
            </p>
            <h1 className="mt-3 font-display text-5xl text-balance">Almost there.</h1>
            <p className="mt-4 max-w-md text-muted-foreground">
              We'll email your tickets the moment we confirm. Doors open one hour before showtime.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-10 space-y-6">
              <Field label="Full name" error={errors.name?.message}>
                <input {...register("name")} placeholder="Ada Lovelace" className="input-field" />
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Email" error={errors.email?.message}>
                  <input
                    {...register("email")}
                    type="email"
                    placeholder="ada@example.com"
                    className="input-field"
                  />
                </Field>
                <Field label="Phone" error={errors.phone?.message}>
                  <input
                    {...register("phone")}
                    type="tel"
                    placeholder="+1 (555) 010 9988"
                    className="input-field"
                  />
                </Field>
              </div>

              <Field label="Number of tickets" error={errors.tickets?.message}>
                <input
                  {...register("tickets", { valueAsNumber: true })}
                  type="number"
                  min={1}
                  max={maxTickets}
                  className="input-field"
                />
              </Field>

              <p className="text-sm text-muted-foreground">
                {remaining === 1 ? "1 ticket left." : `${remaining} tickets left.`} You can book up
                to {maxTickets} in this reservation.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-4 text-sm font-medium text-background transition-all hover:bg-accent disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? "Confirming…" : "Confirm booking"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <div className="sticky top-24 overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
              <img
                src={event.image}
                alt={event.title}
                className="aspect-[5/3] w-full object-cover"
              />
              <div className="p-7">
                <span className="rounded-full bg-accent/10 px-3 py-1 text-xs text-accent">
                  {event.category}
                </span>
                <h2 className="mt-3 font-display text-2xl">{event.title}</h2>
                <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                  <p className="inline-flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5" /> {formatDate(event.event_date)} ·{" "}
                    {event.event_time}
                  </p>
                  <p className="inline-flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" /> {event.location}, {event.city}
                  </p>
                </div>

                <div className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
                  <Row label="Tickets available" value={String(remaining)} />
                  <Row
                    label={`Tickets × ${tickets}`}
                    value={formatPrice(tickets * Number(event.price))}
                  />
                  <Row label="Service fee" value="Included" />
                  <div className="flex items-baseline justify-between border-t border-border pt-3">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-display text-2xl">
                      {Number(event.price) === 0 ? "Free" : formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      </section>

      <SiteFooter />

      <style>{`
        .input-field {
          width: 100%;
          border-radius: 14px;
          border: 1px solid var(--color-border);
          background: var(--color-background);
          padding: 0.85rem 1rem;
          font-size: 0.95rem;
          outline: none;
          transition: all 0.2s;
        }
        .input-field:focus {
          border-color: var(--color-accent);
          box-shadow: 0 0 0 3px color-mix(in oklab, var(--color-accent) 18%, transparent);
        }
      `}</style>
    </div>
  );
}

function getBookingErrorMessage(message?: string) {
  if (!message) return "Booking failed. Please try again.";
  if (message.includes("Not authenticated")) return "Please sign in to complete your booking.";
  if (message.includes("Not enough tickets available")) {
    return "Not enough tickets are available anymore. Please lower the quantity and try again.";
  }
  if (message.includes("Invalid ticket count")) return "Choose between 1 and 10 tickets.";
  if (message.includes("Event not found")) return "This event is no longer available.";
  return message;
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-destructive">{error}</span>}
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
