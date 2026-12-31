"use client";
import { KeyRound, Palette, RotateCcw, Server, SlidersHorizontal, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageTitle } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { auth } from "@/lib/client/auth";
import { useStore, type Prefs } from "@/lib/store";
import { useSystemStatus } from "@/lib/use-ai-status";
import { cn, isEmail } from "@/lib/utils";

const sections = [
  { id: "profile", label: "Profile", icon: User },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "security", label: "Security", icon: KeyRound },
  { id: "system", label: "System", icon: Server },
] as const;
type SectionId = (typeof sections)[number]["id"];

export function SettingsView() {
  const [section, setSection] = useState<SectionId>("profile");
  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle title="Settings" text="Manage your profile, preferences, and how OBSID looks and behaves." />
      <div className="grid gap-8 md:grid-cols-[200px_1fr]">
        <nav aria-label="Settings sections" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <ul className="flex gap-1 md:flex-col">
            {sections.map((s) => (
              <li key={s.id}>
                <button onClick={() => setSection(s.id)} aria-current={section === s.id ? "true" : undefined}
                  className={cn("flex w-full items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm transition-colors", section === s.id ? "bg-elevated text-fg" : "text-muted hover:text-fg")}>
                  <s.icon className={cn("size-4", section === s.id && "text-lime")} aria-hidden />{s.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          {section === "profile" && <ProfileSection />}
          {section === "preferences" && <PreferencesSection />}
          {section === "appearance" && <AppearanceSection />}
          {section === "security" && <SecuritySection />}
          {section === "system" && <SystemSection />}
        </div>
      </div>
    </div>
  );
}

function Panel({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="card p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Row({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-line py-4 last:border-0">
      <div><p className="text-sm font-medium">{title}</p>{text && <p className="mt-0.5 text-sm text-muted">{text}</p>}</div>
      {children}
    </div>
  );
}

function usePrefs() {
  const { state, update } = useStore();
  const set = <K extends keyof Prefs>(k: K, v: Prefs[K]) => update((s) => ({ ...s, prefs: { ...s.prefs, [k]: v } }));
  return { prefs: state.prefs, set };
}

function ProfileSection() {
  const { state, update, log, ready } = useStore();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errs, setErrs] = useState<{ name?: string; email?: string }>({});

  useEffect(() => { if (ready && state.user) { setName(state.user.name); setEmail(state.user.email); } }, [ready, state.user]);

  if (ready && !state.user)
    return (
      <Panel title="Profile" text="You're using OBSID as a guest. Your workspace is saved in this browser.">
        <p className="text-sm text-muted">Sign in to keep your workspace in sync across devices.</p>
        <div className="mt-4 flex gap-2"><Link href="/sign-in" className="text-sm font-medium text-lime">Sign in →</Link></div>
      </Panel>
    );

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errs = {};
    if (name.trim().length < 2) er.name = "Name must be at least 2 characters.";
    if (!isEmail(email)) er.email = "Enter a valid email address.";
    setErrs(er);
    if (Object.keys(er).length) return;
    update((s) => ({ ...s, user: s.user ? { ...s.user, name: name.trim(), email: email.trim() } : s.user }));
    log("Profile updated");
    toast({ title: "Profile updated" });
  };

  return (
    <Panel title="Profile" text={auth.live ? "Synced to your account with your workspace." : "Saved in this browser."}>
      <form onSubmit={save} noValidate className="max-w-md space-y-4">
        <Field label="Name" htmlFor="p-name" error={errs.name}><input id="p-name" className="input" value={name} aria-invalid={!!errs.name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></Field>
        <Field label="Email" htmlFor="p-email" error={errs.email}><input id="p-email" type="email" className="input" value={email} aria-invalid={!!errs.email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
        <Button type="submit">Save profile</Button>
      </form>
    </Panel>
  );
}

function PreferencesSection() {
  const { prefs, set } = usePrefs();
  const { reset } = useStore();
  const toast = useToast();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="space-y-6">
      <Panel title="Account preferences">
        <Row title="Start page" text="Where the dashboard opens after you sign in.">
          <select aria-label="Start page" className="input w-40" value={prefs.startPage} onChange={(e) => { set("startPage", e.target.value as Prefs["startPage"]); toast({ title: "Preference saved" }); }}>
            <option value="overview">Overview</option><option value="assistant">Assistant</option><option value="agents">Agents</option><option value="workspace">Workspace</option>
          </select>
        </Row>
        <Row title="Scheduled daily brief" text="Write your daily brief automatically the first time you open OBSID each day.">
          <Switch checked={prefs.autoBrief} onChange={(v) => { set("autoBrief", v); toast({ title: v ? "Daily brief scheduled" : "Scheduled brief turned off" }); }} label="Scheduled daily brief" />
        </Row>
      </Panel>
      <Panel title="Workspace data" text="Remove everything OBSID has stored in this browser: conversations, agents you built, runs, tasks, documents, finance entries, and your watchlist.">
        <Button variant="danger" onClick={() => setConfirm(true)}>Reset workspace</Button>
      </Panel>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Reset your workspace?" description="Everything OBSID has stored in this browser will be removed. This can't be undone.">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { reset(); setConfirm(false); toast({ tone: "info", title: "Workspace reset" }); router.push("/dashboard"); }}>Reset everything</Button>
        </div>
      </Modal>
    </div>
  );
}

function AppearanceSection() {
  const { prefs, set } = usePrefs();
  return (
    <Panel title="Appearance" text="OBSID uses a dark interface designed for long sessions.">
      <Row title="Glow effects" text="Soft lime glows behind key elements.">
        <Switch checked={prefs.glow} onChange={(v) => set("glow", v)} label="Glow effects" />
      </Row>
      <Row title="Reduce motion" text="Minimise animations. Your system setting is always respected.">
        <Switch checked={prefs.motion === "reduced"} onChange={(v) => set("motion", v ? "reduced" : "system")} label="Reduce motion" />
      </Row>
    </Panel>
  );
}

/** Real password change through Supabase Auth, shown only to signed-in account users. */
function SecuritySection() {
  const { state, ready } = useStore();
  const toast = useToast();
  const [v, setV] = useState({ next: "", confirm: "" });
  const [errs, setErrs] = useState<Partial<typeof v>>({});
  const [busy, setBusy] = useState(false);
  const signedIn = ready && auth.live && !!state.user;

  if (!signedIn)
    return (
      <Panel title="Security" text="Password and sign-in settings belong to an account.">
        <p className="text-sm text-muted">You're using OBSID without an account, so there's no password to manage. Your workspace stays in this browser.</p>
        {auth.live && <div className="mt-4"><Link href="/sign-in" className="text-sm font-medium text-lime">Sign in →</Link></div>}
      </Panel>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Partial<typeof v> = {};
    if (v.next.length < 8 || !/[0-9]/.test(v.next)) er.next = "At least 8 characters, including a number.";
    if (v.confirm !== v.next) er.confirm = "Passwords do not match.";
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await auth.updatePassword(v.next);
      setV({ next: "", confirm: "" });
      toast({ title: "Password updated" });
    } catch (err) {
      toast({ tone: "error", title: "Couldn't update the password", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const bind = (k: keyof typeof v) => ({ id: `s-${k}`, type: "password", className: "input", value: v[k], "aria-invalid": !!errs[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value }) });
  return (
    <Panel title="Security" text={`Signed in as ${state.user?.email}.`}>
      <form onSubmit={submit} noValidate className="max-w-md space-y-4">
        <Field label="New password" htmlFor="s-next" error={errs.next} hint="At least 8 characters, including a number."><input {...bind("next")} autoComplete="new-password" /></Field>
        <Field label="Confirm new password" htmlFor="s-confirm" error={errs.confirm}><input {...bind("confirm")} autoComplete="new-password" /></Field>
        <Button type="submit" disabled={busy}>{busy ? "Updating…" : "Update password"}</Button>
      </form>
    </Panel>
  );
}

function SystemSection() {
  const { status, error } = useSystemStatus();
  const rows = status ? [
    { name: "AI", s: status.ai, note: "Assistant replies, agent runs, and summaries." },
    { name: "Authentication", s: status.auth, note: "Sign-in and profile." },
    { name: "Data", s: status.data, note: "Agents, tasks, documents, and preferences." },
  ] : [];
  return (
    <Panel title="System" text="Which implementation backs each service right now. Reported by the server.">
      {error ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          Couldn't load service status.
          <Button size="sm" variant="ghost" onClick={() => location.reload()}><RotateCcw className="size-3.5" /> Retry</Button>
        </div>
      ) : !status ? (
        <div className="space-y-3" aria-label="Loading service status">{[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-elevated/60" />)}</div>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.name} className="flex flex-col gap-2 rounded-xl border border-line p-4 sm:flex-row sm:items-center">
              <div className="flex-1">
                <p className="font-medium">{r.name}</p>
                <p className="mt-0.5 text-sm text-muted">{r.note}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted">{r.s.label}</span>
                <Badge tone={r.s.live ? "lime" : "info"}>{r.s.live ? "Live" : "Fallback"}</Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-5 text-sm text-muted">Real providers are connected on the server. See <Link href="/docs#adapters" className="text-lime hover:text-lime-soft">Documentation → Service adapters</Link>.</p>
    </Panel>
  );
}
