import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { GraduationCap, Eye, EyeOff, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/auth")({ component: AuthPage });

const emailSchema = z.string().trim().email().max(255);
const passwordSchema = z.string().min(8).max(72);
const nameSchema = z.string().trim().min(1).max(100);

// ─── Password input with show/hide toggle ───────────────────
function PasswordInput({ id, name, placeholder, minLength }: {
  id: string; name: string; placeholder?: string; minLength?: number;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        name={name}
        type={show ? "text" : "password"}
        required
        minLength={minLength}
        placeholder={placeholder}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        tabIndex={-1}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

// ─── Main auth page ──────────────────────────────────────────
function AuthPage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"auth" | "forgot" | "forgot-sent" | "reset">("auth");
  const [forgotEmail, setForgotEmail] = useState("");

  // Detect password reset link (Supabase adds #access_token to URL)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes("type=recovery")) setMode("reset");
  }, []);

  useEffect(() => {
    if (user && mode === "auth") nav({ to: "/dashboard" });
  }, [user, mode, nav]);

  // ── Sign in ────────────────────────────────────────────────
  async function onSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = emailSchema.safeParse(fd.get("email"));
    const password = passwordSchema.safeParse(fd.get("password"));
    if (!email.success || !password.success) return toast.error("Invalid email or password");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.data,
      password: password.data,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back!");
  }

  // ── Sign up ────────────────────────────────────────────────
  async function onSignUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = nameSchema.safeParse(fd.get("name"));
    const email = emailSchema.safeParse(fd.get("email"));
    const password = passwordSchema.safeParse(fd.get("password"));
    if (!name.success) return toast.error("Enter your full name");
    if (!email.success) return toast.error("Enter a valid email address");
    if (!password.success) return toast.error("Password must be at least 8 characters");
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.data,
      password: password.data,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: name.data },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created! Check your email to confirm.");
  }

  // ── Forgot password ────────────────────────────────────────
  async function onForgot(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = emailSchema.safeParse(forgotEmail);
    if (!email.success) return toast.error("Enter a valid email address");
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
      redirectTo: `${window.location.origin}/auth`,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    setMode("forgot-sent");
  }

  // ── Reset password ─────────────────────────────────────────
  async function onReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = passwordSchema.safeParse(fd.get("password"));
    const confirm = fd.get("confirm") as string;
    if (!password.success) return toast.error("Password must be at least 8 characters");
    if (password.data !== confirm) return toast.error("Passwords do not match");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: password.data });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated! You can now sign in.");
    setMode("auth");
    window.location.hash = "";
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.62_0.21_280/0.25),transparent_60%)]" />

      <div className="relative mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2 font-display text-lg font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="h-4 w-4" />
          </span>
          TechBridge
        </Link>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-lg">

          {/* ── Forgot password sent ── */}
          {mode === "forgot-sent" && (
            <div className="py-4 text-center">
              <div className="text-4xl">📬</div>
              <h2 className="mt-4 text-xl font-bold">Check your email</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                We sent a password reset link to <span className="font-semibold text-foreground">{forgotEmail}</span>.
                Click the link in the email to set a new password.
              </p>
              <Button variant="ghost" className="mt-6" onClick={() => setMode("auth")}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to sign in
              </Button>
            </div>
          )}

          {/* ── Forgot password form ── */}
          {mode === "forgot" && (
            <div>
              <button
                onClick={() => setMode("auth")}
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <h2 className="text-xl font-bold">Reset your password</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter your email and we'll send you a link to reset your password.
              </p>
              <form onSubmit={onForgot} className="mt-6 space-y-4">
                <div>
                  <Label htmlFor="forgot-email">Email address</Label>
                  <Input
                    id="forgot-email"
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="mt-1"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Sending…" : "Send reset link"}
                </Button>
              </form>
            </div>
          )}

          {/* ── Reset password form (from email link) ── */}
          {mode === "reset" && (
            <div>
              <h2 className="text-xl font-bold">Set a new password</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Choose a strong password for your account.
              </p>
              <form onSubmit={onReset} className="mt-6 space-y-4">
                <div>
                  <Label htmlFor="new-password">New password</Label>
                  <PasswordInput id="new-password" name="password" minLength={8} placeholder="Min. 8 characters" />
                </div>
                <div>
                  <Label htmlFor="confirm-password">Confirm password</Label>
                  <PasswordInput id="confirm-password" name="confirm" minLength={8} placeholder="Repeat your password" />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Updating…" : "Update password"}
                </Button>
              </form>
            </div>
          )}

          {/* ── Sign in / Sign up tabs ── */}
          {mode === "auth" && (
            <Tabs defaultValue="signin">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Sign in</TabsTrigger>
                <TabsTrigger value="signup">Create account</TabsTrigger>
              </TabsList>

              {/* Sign in */}
              <TabsContent value="signin">
                <form onSubmit={onSignIn} className="mt-6 space-y-4">
                  <div>
                    <Label htmlFor="signin-email">Email</Label>
                    <Input id="signin-email" name="email" type="email" required placeholder="you@example.com" className="mt-1" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="signin-password">Password</Label>
                      <button
                        type="button"
                        onClick={() => setMode("forgot")}
                        className="text-xs text-primary hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="mt-1">
                      <PasswordInput id="signin-password" name="password" minLength={8} placeholder="Your password" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Signing in…" : "Sign in"}
                  </Button>
                </form>
              </TabsContent>

              {/* Sign up */}
              <TabsContent value="signup">
                <form onSubmit={onSignUp} className="mt-6 space-y-4">
                  <div>
                    <Label htmlFor="signup-name">Full name</Label>
                    <Input id="signup-name" name="name" required placeholder="Tolu Adeyemi" className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="signup-email">Email</Label>
                    <Input id="signup-email" name="email" type="email" required placeholder="you@example.com" className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="mt-1">
                      <PasswordInput id="signup-password" name="password" minLength={8} placeholder="Min. 8 characters" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Creating account…" : "Create account"}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    By creating an account you agree to our Terms of Service.
                  </p>
                </form>
              </TabsContent>
            </Tabs>
          )}

        </div>
      </div>
    </div>
  );
}