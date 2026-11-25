import { useState } from "react";
import { LogIn } from "lucide-react";
import { authenticate } from "./auth";
import { DEMO_USERS, isDemoMode } from "./access";

/** Always show clickable demo accounts while demo mode is on (default). */
const DEMO_PICKS = [
  { label: "Platform Owner", email: "owner@pahachan.demo", password: "OwnerDemo!2026" },
  { label: "Platform Admin", email: "admin@pahachan.demo", password: "AdminDemo!2026" },
  { label: "Orders Staff (2 brands)", email: "orders.staff@pahachan.demo", password: "StaffDemo!2026" },
  { label: "Finance Staff", email: "finance.staff@pahachan.demo", password: "FinanceDemo!2026" },
  { label: "Unscoped Staff", email: "new.staff@pahachan.demo", password: "EmptyDemo!2026" },
  { label: "Brand Owner", email: "owner@aisa.demo", password: "BrandOwner!2026" },
  { label: "Brand Admin", email: "admin@aisa.demo", password: "BrandAdmin!2026" },
  { label: "Brand Staff", email: "staff@aisa.demo", password: "BrandStaff!2026" },
];

/** Desktop left panel art only — not shown on phone. */
function BrandPanelArt() {
  return (
    <svg viewBox="0 0 320 260" className="w-full max-w-[19rem]" aria-hidden="true">
      <ellipse cx="160" cy="238" rx="118" ry="14" fill="#001E55" opacity="0.08" />
      <rect x="58" y="48" width="10" height="170" rx="4" fill="#001E55" />
      <rect x="252" y="48" width="10" height="170" rx="4" fill="#001E55" />
      <rect x="58" y="48" width="204" height="12" rx="6" fill="#001E55" />
      <path d="M88 78h28l6 78H82z" fill="#EE8802" opacity="0.9" />
      <path d="M128 72h30l5 84h-40z" fill="#001E55" />
      <path d="M168 80h28l7 76h-42z" fill="#F0A33A" />
      <path d="M206 74h30l6 82h-42z" fill="#16356E" />
      <path d="M102 68c0-8 8-14 14-14s14 6 14 14" fill="none" stroke="#94A3B8" strokeWidth="3" />
      <path d="M143 64c0-8 8-14 14-14s14 6 14 14" fill="none" stroke="#94A3B8" strokeWidth="3" />
      <path d="M182 70c0-8 8-14 14-14s14 6 14 14" fill="none" stroke="#94A3B8" strokeWidth="3" />
      <path d="M221 66c0-8 8-14 14-14s14 6 14 14" fill="none" stroke="#94A3B8" strokeWidth="3" />
      <rect x="28" y="178" width="28" height="36" rx="6" fill="#EE8802" opacity="0.35" />
      <path d="M42 178c-10-22 2-40 2-40s14 16 8 40" fill="#001E55" opacity="0.55" />
      <path d="M42 178c10-24-2-42-2-42s-12 18-6 42" fill="#001E55" opacity="0.4" />
      <rect x="264" y="178" width="28" height="36" rx="6" fill="#EE8802" opacity="0.35" />
      <path d="M278 178c-10-22 2-40 2-40s14 16 8 40" fill="#001E55" opacity="0.55" />
      <path d="M278 178c10-24-2-42-2-42s-12 18-6 42" fill="#001E55" opacity="0.4" />
    </svg>
  );
}

export function LoginForm({ onSuccess }) {
  const demoOn = isDemoMode();
  const picks = demoOn ? DEMO_PICKS : [];
  const [email, setEmail] = useState(picks[0]?.email || "");
  const [password, setPassword] = useState(picks[0]?.password || "");
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");

  const ready = email.trim().length > 3 && password.trim().length > 0;

  const submit = (event) => {
    event.preventDefault();
    if (!ready) return;
    const result = authenticate(email, password);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    setMessage("");
    onSuccess(result.session);
  };

  const useAccount = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setMessage("");
  };

  return (
    <form className="w-full" onSubmit={submit}>
      <img src="/logo/logo-ducku-2.png" alt="Dukify" className="mx-auto mb-8 h-12 w-auto max-w-[220px] object-contain sm:mx-0 sm:object-left" />
      <h1 className="text-[1.5rem] leading-none font-bold tracking-tight text-[#001E55]">Sign in</h1>
      {demoOn ? null : (
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#64748B]">
          Demo login is off. Set VITE_DEMO_MODE=true or configure Supabase Auth.
        </p>
      )}

      <label className="mt-8 block text-sm font-medium text-[#001E55]">
        Email
        <input
          className="mt-1.5 w-full rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3.5 text-[#1F2937] outline-none transition focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>

      <label className="mt-4 block text-sm font-medium text-[#001E55]">
        Password
        <div className="relative mt-1.5">
          <input
            className="w-full rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3.5 pr-16 text-[#1F2937] outline-none transition focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button
            type="button"
            className="absolute top-1/2 right-4 -translate-y-1/2 text-sm font-medium text-[#64748B]"
            onClick={() => setShow((value) => !value)}
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>
      </label>

      {message ? <p className="mt-3 text-sm text-rose-600">{message}</p> : null}

      <button
        type="submit"
        disabled={!ready}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold text-[#001E55] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        style={{ background: "#EE8802" }}
      >
        <LogIn className="h-4 w-4" />
        Login
      </button>

      {picks.length ? (
        <div className="mt-9">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#64748B] uppercase">
            Demo accounts · {DEMO_USERS.length}
          </p>
          <ul className="mt-3 max-h-44 space-y-1 overflow-y-auto pr-1">
            {picks.map((account) => {
              const active = email === account.email;
              return (
                <li key={account.email}>
                  <button
                    type="button"
                    aria-pressed={active}
                    className={`flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition ${
                      active ? "bg-[#EEF3FA]" : "hover:bg-[#F7F9FC]"
                    }`}
                    onClick={() => useAccount(account)}
                  >
                    <span className="text-sm font-medium text-[#001E55]">{account.label}</span>
                    <span className="mt-0.5 truncate text-xs text-[#64748B]">
                      {account.email}
                      <span className="px-1.5 text-[#E2E8F0]">·</span>
                      <span className="font-mono">{account.password}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </form>
  );
}

/** Desktop: cream left brand panel. Phone: form only (aside hidden). */
export function Login({ onSuccess }) {
  return (
    <div className="grid min-h-[100svh] bg-white lg:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]">
      <aside className="relative hidden min-h-[100svh] flex-col bg-[#FFF4E8] lg:flex">
        <div className="shrink-0 px-12 pt-10 xl:px-16 xl:pt-12">
          <img
            src="/logo/logo-ducku-2.png"
            alt="Dukify"
            className="h-9 w-auto max-w-[9.5rem] object-contain object-left"
          />
        </div>
        <div className="flex flex-1 items-center px-12 pb-12 xl:px-16 xl:pb-14">
          <div className="w-full max-w-[22rem]">
            <h2 className="text-[2rem] leading-[1.12] font-bold tracking-tight text-[#001E55] xl:text-[2.35rem]">
              Unlock your brand
              <span className="mt-1 block text-[#EE8802]">workspace</span>
            </h2>
            <p className="mt-4 max-w-[20rem] text-sm leading-relaxed text-[#64748B]">
              Catalogue, storefront, and orders for every label on one desk.
            </p>
            <div className="mt-10">
              <BrandPanelArt />
            </div>
          </div>
        </div>
      </aside>

      <main className="flex min-h-[100svh] flex-col px-5 py-6 sm:px-10 lg:px-12 xl:px-16">
        <div className="mx-auto my-auto w-full max-w-md py-6">
          <LoginForm onSuccess={onSuccess} />
        </div>
      </main>
    </div>
  );
}
