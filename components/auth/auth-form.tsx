"use client";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-notice";
import { Field } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { auth, AuthError } from "@/lib/client/auth";
import { useStore } from "@/lib/store";
import { isEmail } from "@/lib/utils";

type Mode = "sign-in" | "sign-up";
type Errors = Partial<Record<"name" | "email" | "password" | "confirm", string>>;

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const toast = useToast();
  const { state, update, log } = useStore();
  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const signUp = mode === "sign-up";

  const validate = (): Errors => {
    const e: Errors = {};
    if (signUp && values.name.trim().length < 2) e.name = "Please enter your name (at least 2 characters).";
    if (!isEmail(values.email)) e.email = "Enter a valid email address.";
    if (values.password.length < 8) e.password = "Password must be at least 8 characters.";
    else if (signUp && !/[0-9]/.test(values.password)) e.password = "Include at least one number.";
    if (signUp && values.confirm !== values.password) e.confirm = "Passwords do not match.";
    return e;
  };

  const set = (k: keyof typeof values) => (ev: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [k]: ev.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    setFormError(null);
    let user;
    try {
      user = signUp ? await auth.signUp(values.name, values.email, values.password) : await auth.signIn(values.email, values.password);
    } catch (err) {
      if (err instanceof AuthError && err.kind === "confirm") {
        toast({ title: "Check your email", text: err.message });
        setLoading(false);
        router.push("/sign-in");
        return;
      }
      setFormError((err as Error).message || "Something went wrong. Please try again.");
      setLoading(false);
      return;
    }
    const u = user;
    update((s) => ({ ...s, user: { ...u, name: !signUp && s.user?.email === u.email ? s.user.name : u.name, joinedAt: s.user?.joinedAt ?? u.joinedAt } }));
    log(auth.live ? (signUp ? "Account created" : "Signed in") : signUp ? "Demo profile created" : "Signed in (demo)");
    toast(auth.live
      ? { title: signUp ? "Account created" : "Signed in", text: "Your workspace syncs to your account." }
      : { title: signUp ? "Demo profile created" : "Signed in", text: "Your profile is stored only in this browser." });
    const start = state.prefs.startPage;
    router.push(start === "overview" ? "/dashboard" : `/dashboard/${start}`);
  };

  const input = (k: keyof typeof values) => ({ id: k, value: values[k], onChange: set(k), "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined, className: "input" });

  return (
    <div>
      <h1 className="text-3xl font-semibold">{signUp ? "Create your profile" : "Welcome back"}</h1>
      <p className="mt-2 text-muted">{signUp ? "Start exploring the OBSID dashboard." : "Sign in to continue to your dashboard."}</p>
      {!auth.live && <DemoNotice className="mt-6">Demo authentication: no account is created on a server and your password is never stored.</DemoNotice>}
      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        {formError && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">{formError}</p>}
        {signUp && <Field label="Name" htmlFor="name" error={errors.name}><input {...input("name")} autoComplete="name" /></Field>}
        <Field label="Email" htmlFor="email" error={errors.email}><input {...input("email")} type="email" autoComplete="email" inputMode="email" /></Field>
        <Field label="Password" htmlFor="password" error={errors.password} hint={signUp ? "At least 8 characters, including a number." : undefined}>
          <div className="relative">
            <input {...input("password")} type={show ? "text" : "password"} autoComplete={signUp ? "new-password" : "current-password"} />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-fg">
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        {signUp && <Field label="Confirm password" htmlFor="confirm" error={errors.confirm}><input {...input("confirm")} type={show ? "text" : "password"} autoComplete="new-password" /></Field>}
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading && <LoaderCircle className="size-4 animate-spin" />}
          {signUp ? "Create profile" : "Sign in"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        {signUp ? "Already have a profile? " : "New to OBSID? "}
        <Link href={signUp ? "/sign-in" : "/sign-up"} className="font-medium text-lime hover:text-lime-soft">{signUp ? "Sign in" : "Create one"}</Link>
      </p>
      <p className="mt-3 text-center text-sm"><Link href="/dashboard" className="text-subtle hover:text-fg">Continue as guest →</Link></p>
    </div>
  );
}
