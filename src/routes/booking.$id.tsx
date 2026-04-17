import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Calendar, MapPin } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { addBooking, getEvent, formatDate } from "@/lib/events-store";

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

export const Route = createFileRoute("/booking/$id")({
  loader: ({ params }) => {
    const event = getEvent(params.id);
    if (!event) throw notFound();
    return { event };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `Book ${loaderData.event.title} — Lumière` },
          { name: "description", content: `Reserve your tickets for ${loaderData.event.title}.` },
        ]
      : [],
  }),
  component: BookingPage,
});

function BookingPage() {
  const { event } = Route.useLoaderData();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", tickets: 1 },
  });

  const tickets = Number(watch("tickets")) || 1;
  const total = tickets * event.price;

  const onSubmit = async (values: FormValues) => {
    const booking = addBooking({
      eventId: event.id,
      eventTitle: event.title,
      name: values.name,
      email: values.email,
      phone: values.phone,
      tickets: values.tickets,
      total: values.tickets * event.price,
    });
    navigate({ to: "/success/$id", params: { id: booking.id } });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="mx-auto max-w-6xl px-6 pt-10 pb-24 lg:px-10">
        <Link
          to="/events/$id"
          params={{ id: event.id }}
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
                <input
                  {...register("name")}
                  placeholder="Ada Lovelace"
                  className="input-field"
                />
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
                  max={10}
                  className="input-field"
                />
              </Field>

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
              <img src={event.image} alt={event.title} className="aspect-[5/3] w-full object-cover" />
              <div className="p-7">
                <span className="rounded-full bg-accent/10 px-3 py-1 text-xs text-accent">
                  {event.category}
                </span>
                <h2 className="mt-3 font-display text-2xl">{event.title}</h2>
                <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                  <p className="inline-flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5" /> {formatDate(event.date)} · {event.time}
                  </p>
                  <p className="inline-flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" /> {event.location}, {event.city}
                  </p>
                </div>

                <div className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
                  <Row label={`Tickets × ${tickets}`} value={`$${(tickets * event.price).toFixed(2)}`} />
                  <Row label="Service fee" value="Included" />
                  <div className="flex items-baseline justify-between border-t border-border pt-3">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-display text-2xl">
                      {event.price === 0 ? "Free" : `$${total.toFixed(2)}`}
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
