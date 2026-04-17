import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { useAuth } from "@/lib/auth-context";

interface AuthSearch {
  redirect: string;
  mode: "signin" | "signup";
}

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : "/",
    mode: search.mode === "signup" ? "signup" : "signin",
  }),
  head: () => ({
    meta: [{ title: "Sign in — Event-pro" }],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { user, signIn, signUp, loading } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">(search.mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already signed in
  useEffect(() => {
    if (!loading && user) {
      navigate({ to: search.redirect || "/", replace: true });
    }
  }, [loading, user, navigate, search.redirect]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "signin") {
        const { error } = await signIn(email, password);
        if (error) toast.error(error);
        else toast.success("Welcome back!");
      } else {
        if (fullName.trim().length < 2) {
          toast.error("Please enter your full name");
          return;
        }
        if (password.length < 6) {
          toast.error("Password must be at least 6 characters");
          return;
        }
        const { error } = await signUp(email, password, fullName, phone);
        if (error) toast.error(error);
        else toast.success("Account created — you're signed in.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="mx-auto grid max-w-6xl gap-16 px-6 pt-12 pb-24 lg:grid-cols-2 lg:px-10 lg:pt-20">
        <div className="hidden lg:block">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground link-underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 font-display text-6xl leading-[1] text-balance"
          >
            {mode === "signin" ? "Welcome back." : "Join the room."}
          </motion.h1>
          <p className="mt-6 max-w-sm text-muted-foreground">
            {mode === "signin"
              ? "Sign in to view your tickets, manage bookings, and check in faster."
              : "Create a free account to book events, save favorites, and get curated picks each week."}
          </p>

          <div className="mt-16 space-y-6 border-l-2 border-accent pl-6 text-sm">
            <p className="text-muted-foreground">
              <span className="font-display text-2xl text-foreground">38k+</span>
              <br />
              tickets booked through Event-pro
            </p>
            <p className="text-muted-foreground">
              <span className="font-display text-2xl text-foreground">120+</span>
              <br />
              curated events this season
            </p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-border bg-card p-8 shadow-soft md:p-10"
        >
          <div className="flex gap-1 rounded-full bg-secondary p-1">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 rounded-full px-4 py-2 text-sm transition ${
                  mode === m ? "bg-background shadow-soft" : "text-muted-foreground"
                }`}
              >
                {m === "signin" ? "Sign in" : "Sign up"}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            {mode === "signup" && (
              <>
                <Field label="Full name">
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="auth-input"
                  />
                </Field>
                <Field label="Phone">
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 010 9988"
                    className="auth-input"
                  />
                </Field>
              </>
            )}

            <Field label="Email">
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="auth-input"
              />
            </Field>

            <Field label="Password">
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "signup" ? "At least 6 characters" : "Your password"}
                minLength={6}
                className="auth-input"
              />
            </Field>

            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 text-sm font-medium text-background transition-all hover:bg-accent disabled:opacity-60"
            >
              {submitting
                ? "Please wait…"
                : mode === "signin"
                  ? "Sign in"
                  : "Create account"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <p className="text-center text-xs text-muted-foreground">
              {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                className="text-foreground link-underline"
              >
                {mode === "signin" ? "Create an account" : "Sign in instead"}
              </button>
            </p>
          </form>
        </motion.div>
      </section>

      <style>{`
        .auth-input {
          width: 100%;
          border-radius: 12px;
          border: 1px solid var(--color-border);
          background: var(--color-background);
          padding: 0.85rem 1rem;
          font-size: 0.95rem;
          outline: none;
          transition: all 0.2s;
        }
        .auth-input:focus {
          border-color: var(--color-accent);
          box-shadow: 0 0 0 3px color-mix(in oklab, var(--color-accent) 18%, transparent);
        }
      `}</style>
    </div>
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
