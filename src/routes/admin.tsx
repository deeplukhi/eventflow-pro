import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, Calendar, Users, IndianRupee } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import {
  CATEGORIES,
  formatDate,
  formatPrice,
  resolveImage,
  type EventCategory,
  type EventRecord,
} from "@/lib/event-helpers";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin — Event-pro" }],
  }),
  component: AdminPage,
});

interface BookingRow {
  id: string;
  event_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  tickets: number;
  total: number;
  created_at: string;
  events: { title: string } | null;
}

type Tab = "events" | "bookings";

function AdminPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("events");
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [editing, setEditing] = useState<EventRecord | null>(null);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate({ to: "/auth", search: { redirect: "/admin", mode: "signin" }, replace: true });
    }
  }, [authLoading, user, navigate]);

  const refresh = async () => {
    const [{ data: ev }, { data: bk }] = await Promise.all([
      supabase.from("events").select("*").order("event_date", { ascending: true }),
      supabase
        .from("bookings")
        .select("*, events(title)")
        .order("created_at", { ascending: false }),
    ]);
    setEvents((ev as EventRecord[]) ?? []);
    setBookings((bk as unknown as BookingRow[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    if (user && isAdmin) refresh();
    else if (!authLoading) setLoading(false);
  }, [user, isAdmin, authLoading]);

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

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-2xl px-6 py-32 text-center">
          <h1 className="font-display text-5xl">Admins only.</h1>
          <p className="mt-4 text-muted-foreground">
            Your account doesn't have admin access. Ask the site owner to grant you the{" "}
            <code className="rounded bg-secondary px-2 py-0.5 text-sm">admin</code> role in the
            <code className="rounded bg-secondary px-2 py-0.5 text-sm">user_roles</code> table.
          </p>
        </div>
        <SiteFooter />
      </div>
    );
  }

  const totalRevenue = bookings.reduce((s, b) => s + Number(b.total), 0);
  const totalTickets = bookings.reduce((s, b) => s + b.tickets, 0);

  const onDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Event deleted");
      refresh();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="mx-auto max-w-7xl px-6 pt-12 pb-24 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Control room</p>
            <h1 className="mt-3 font-display text-5xl md:text-6xl">Admin Dashboard</h1>
          </div>
          <button
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background transition-all hover:bg-accent"
          >
            <Plus className="h-4 w-4" /> New event
          </button>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <StatCard icon={Calendar} label="Active events" value={events.length.toString()} />
          <StatCard icon={Users} label="Tickets booked" value={totalTickets.toString()} />
          <StatCard icon={IndianRupee} label="Revenue" value={formatPrice(totalRevenue)} />
        </div>

        <div className="mt-12 flex gap-2 border-b border-border">
          {(["events", "bookings"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative px-5 py-3 text-sm capitalize transition ${
                tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
              {tab === t && (
                <motion.div
                  layoutId="adminTab"
                  className="absolute inset-x-0 -bottom-px h-0.5 bg-accent"
                />
              )}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : tab === "events" ? (
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="hidden grid-cols-12 gap-4 border-b border-border px-6 py-4 text-xs uppercase tracking-widest text-muted-foreground md:grid">
                <div className="col-span-5">Event</div>
                <div className="col-span-2">Category</div>
                <div className="col-span-2">Date</div>
                <div className="col-span-1">Sold</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>
              {events.map((e) => (
                <div
                  key={e.id}
                  className="grid grid-cols-1 gap-4 border-b border-border px-6 py-5 last:border-0 md:grid-cols-12 md:items-center"
                >
                  <div className="col-span-5 flex items-center gap-4">
                    <img
                      src={resolveImage(e.slug, e.image_url)}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg">{e.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{e.city}</p>
                    </div>
                  </div>
                  <div className="col-span-2 text-sm">{e.category}</div>
                  <div className="col-span-2 text-sm">{formatDate(e.event_date)}</div>
                  <div className="col-span-1 text-sm">
                    {e.sold}/{e.capacity}
                  </div>
                  <div className="col-span-2 flex justify-end gap-2">
                    <button
                      onClick={() => setEditing(e)}
                      className="grid h-9 w-9 place-items-center rounded-full border border-border transition hover:bg-secondary"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(e.id, e.title)}
                      className="grid h-9 w-9 place-items-center rounded-full border border-border text-destructive transition hover:bg-destructive hover:text-destructive-foreground"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {bookings.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <p className="font-display text-2xl">No bookings yet.</p>
                </div>
              ) : (
                <>
                  <div className="hidden grid-cols-12 gap-4 border-b border-border px-6 py-4 text-xs uppercase tracking-widest text-muted-foreground md:grid">
                    <div className="col-span-3">Booking</div>
                    <div className="col-span-3">Event</div>
                    <div className="col-span-2">Guest</div>
                    <div className="col-span-2">Contact</div>
                    <div className="col-span-1">Tickets</div>
                    <div className="col-span-1 text-right">Total</div>
                  </div>
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="grid grid-cols-1 gap-4 border-b border-border px-6 py-5 last:border-0 md:grid-cols-12 md:items-center"
                    >
                      <div className="col-span-3">
                        <p className="font-mono text-xs text-muted-foreground">
                          {b.id.slice(0, 8)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(b.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="col-span-3 truncate text-sm">{b.events?.title ?? "—"}</div>
                      <div className="col-span-2 text-sm">{b.guest_name}</div>
                      <div className="col-span-2 truncate text-xs text-muted-foreground">
                        {b.guest_email}
                        <br />
                        {b.guest_phone}
                      </div>
                      <div className="col-span-1 text-sm">{b.tickets}</div>
                      <div className="col-span-1 text-right font-display">
                        {formatPrice(Number(b.total))}
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </section>

      <SiteFooter />

      <AnimatePresence>
        {(editing || creating) && (
          <EventModal
            event={editing}
            onClose={() => {
              setEditing(null);
              setCreating(false);
            }}
            onSaved={() => {
              setEditing(null);
              setCreating(false);
              refresh();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-accent" />
      </div>
      <p className="mt-3 font-display text-4xl">{value}</p>
    </div>
  );
}

interface EventForm {
  id?: string;
  slug: string;
  title: string;
  category: EventCategory;
  event_date: string;
  event_time: string;
  location: string;
  city: string;
  price: number;
  image_url: string;
  description: string;
  capacity: number;
}

function EventModal({
  event,
  onClose,
  onSaved,
}: {
  event: EventRecord | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<EventForm>(
    event
      ? {
          id: event.id,
          slug: event.slug,
          title: event.title,
          category: event.category as EventCategory,
          event_date: event.event_date,
          event_time: event.event_time,
          location: event.location,
          city: event.city,
          price: Number(event.price),
          image_url: event.image_url,
          description: event.description,
          capacity: event.capacity,
        }
      : {
          slug: "",
          title: "",
          category: "Music",
          event_date: new Date().toISOString().slice(0, 10),
          event_time: "20:00",
          location: "",
          city: "",
          price: 2999,
          image_url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200",
          description: "",
          capacity: 200,
        },
  );
  const [saving, setSaving] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const slug =
      form.slug ||
      form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60);

    const payload = { ...form, slug };

    const { error } = form.id
      ? await supabase.from("events").update(payload).eq("id", form.id)
      : await supabase.from("events").insert(payload);

    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success(form.id ? "Event updated" : "Event created");
      onSaved();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-3xl bg-background shadow-elegant"
      >
        <div className="flex items-center justify-between border-b border-border px-7 py-5">
          <h3 className="font-display text-2xl">{event ? "Edit event" : "Create event"}</h3>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="max-h-[70vh] space-y-5 overflow-y-auto px-7 py-6">
          <Field label="Title">
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="modal-input"
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Category">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })}
                className="modal-input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Price (₹)">
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="modal-input"
              />
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Date">
              <input
                type="date"
                required
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                className="modal-input"
              />
            </Field>
            <Field label="Time">
              <input
                type="time"
                required
                value={form.event_time}
                onChange={(e) => setForm({ ...form, event_time: e.target.value })}
                className="modal-input"
              />
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Venue">
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="modal-input"
              />
            </Field>
            <Field label="City">
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="modal-input"
              />
            </Field>
          </div>

          <Field label="Capacity">
            <input
              type="number"
              min={1}
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
              className="modal-input"
            />
          </Field>

          <Field label="Image URL">
            <input
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              className="modal-input"
            />
          </Field>

          <Field label="Description">
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="modal-input resize-none"
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-border px-5 py-2.5 text-sm hover:bg-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-foreground px-6 py-2.5 text-sm text-background hover:bg-accent disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save event"}
            </button>
          </div>
        </form>

        <style>{`
          .modal-input {
            width: 100%;
            border-radius: 12px;
            border: 1px solid var(--color-border);
            background: var(--color-background);
            padding: 0.7rem 0.9rem;
            font-size: 0.9rem;
            outline: none;
            transition: all 0.2s;
          }
          .modal-input:focus {
            border-color: var(--color-accent);
            box-shadow: 0 0 0 3px color-mix(in oklab, var(--color-accent) 18%, transparent);
          }
        `}</style>
      </motion.div>
    </motion.div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}
