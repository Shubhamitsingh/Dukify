import { useState } from "react";
import { Expand, Monitor, Smartphone } from "lucide-react";
import { usePartner } from "../store";

const LIVE_STORE_URL = "https://mentalfellow.vercel.app/";
const LIVE_STORE_HOST = "mentalfellow.vercel.app";

const chip =
  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";

function ModeToggle({ mode, onChange }) {
  return (
    <div className="flex gap-1.5">
      <button
        type="button"
        className={`${chip} ${mode === "desktop" ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0] dark:ring-gray-600"}`}
        onClick={() => onChange("desktop")}
        aria-pressed={mode === "desktop"}
      >
        <Monitor className="h-3.5 w-3.5" />
        Desktop
      </button>
      <button
        type="button"
        className={`${chip} ${mode === "mobile" ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0] dark:ring-gray-600"}`}
        onClick={() => onChange("mobile")}
        aria-pressed={mode === "mobile"}
      >
        <Smartphone className="h-3.5 w-3.5" />
        Mobile
      </button>
    </div>
  );
}

export default function StorePage() {
  const partner = usePartner();
  const [mode, setMode] = useState("desktop");
  const brandName = partner.brand?.name || "Brand";
  const mobile = mode === "mobile";

  function openLiveSite() {
    window.open(LIVE_STORE_URL, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex h-[calc(100dvh-7.25rem)] flex-col py-2 sm:py-3">
      <div
        className={`flex min-h-0 flex-1 flex-col overflow-hidden border border-[#E2E8F0] bg-white shadow-sm dark:border-gray-700 dark:bg-gray-950 ${
          mobile ? "mx-auto w-full max-w-[390px] rounded-[1.5rem]" : "w-full rounded-xl"
        }`}
      >
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white px-3 py-2.5 dark:border-gray-800 dark:bg-gray-950">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="flex gap-1" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-[#FECACA]" />
              <span className="h-2 w-2 rounded-full bg-[#FDE68A]" />
              <span className="h-2 w-2 rounded-full bg-[#BBF7D0]" />
            </span>
            <span className="truncate rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[11px] text-[#64748B] dark:bg-gray-900">
              {LIVE_STORE_HOST}
            </span>
            <span className="rounded-md bg-[#166534] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
              Live
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <ModeToggle mode={mode} onChange={setMode} />
            <button
              type="button"
              className={`${chip} text-[#001E55] ring-1 ring-[#E2E8F0] dark:text-white dark:ring-gray-600`}
              onClick={openLiveSite}
            >
              <Expand className="h-3.5 w-3.5" />
              Open full screen
            </button>
          </div>
        </div>

        <div className="relative min-h-0 flex-1 bg-white">
          <iframe
            key={mode}
            title={`${brandName} live storefront`}
            src={LIVE_STORE_URL}
            className="absolute inset-0 h-full w-full border-0 bg-white"
            referrerPolicy="no-referrer-when-downgrade"
            allow="fullscreen"
          />
        </div>
      </div>
    </div>
  );
}

StorePage.moduleId = "store";
