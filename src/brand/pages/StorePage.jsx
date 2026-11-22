import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLink, Monitor, Smartphone } from "lucide-react";
import { usePartner } from "../store";
import { PageHead } from "../ui";

const storeChip =
  "rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";

function Preview({ store, products, mode }) {
  const featured = products.filter((product) => product.featured && product.selected).slice(0, 3);
  const mobile = mode === "mobile";
  return (
    <div
      className={`overflow-hidden border border-[#E2E8F0] bg-white dark:border-gray-700 dark:bg-gray-900 ${
        mobile ? "mx-auto max-w-[320px] rounded-[1.75rem]" : "rounded-xl"
      }`}
    >
      {mobile ? <div className="mx-auto mt-2 mb-1 h-1 w-16 rounded-full bg-gray-200 dark:bg-gray-700" /> : null}
      <div className="flex items-center justify-between gap-2 px-4 py-3 text-white" style={{ background: store.color }}>
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/20 text-[11px] font-bold">
            {(store.faviconText || store.logoText || "B").slice(0, 1)}
          </span>
          <strong className="min-w-0 truncate text-sm" style={{ fontFamily: store.font }}>
            {store.logoText || "Brand"}
          </strong>
        </div>
        {!mobile ? (
          <span className="max-w-[55%] truncate text-[11px] text-white/85">{store.links.map((link) => link.label).join(" · ")}</span>
        ) : (
          <span className="text-[11px] text-white/80">Menu</span>
        )}
      </div>
      {store.sections.find((section) => section.id === "hero")?.enabled ? (
        <div className="px-4 py-7 sm:py-8" style={{ background: `${store.color}12` }}>
          <p className="text-[10px] font-semibold tracking-[0.16em] uppercase" style={{ color: store.color }}>
            New season
          </p>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight sm:text-xl" style={{ fontFamily: store.font }}>
            {store.heroTitle}
          </h3>
          <p className="mt-1.5 max-w-xl text-sm leading-5 text-gray-600 dark:text-gray-300">{store.heroText}</p>
          <button type="button" className="mt-4 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white" style={{ background: store.color }}>
            Shop now
          </button>
        </div>
      ) : null}
      {store.banners.length ? (
        <div className="space-y-2 px-4 py-3">
          {store.banners.map((banner) => (
            <div key={banner.id} className="rounded-xl border border-dashed px-3 py-2.5" style={{ borderColor: `${store.color}55`, background: `${store.color}08` }}>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{banner.title}</p>
              <p className="text-xs text-gray-500">{banner.subtitle}</p>
            </div>
          ))}
        </div>
      ) : null}
      {store.sections.find((section) => section.id === "featured")?.enabled ? (
        <div className="px-4 pb-4">
          <p className="mb-2 text-[11px] font-semibold tracking-[0.14em] text-gray-400 uppercase">Featured</p>
          <div className={`grid gap-2 ${mobile ? "grid-cols-2" : "grid-cols-3"}`}>
            {featured.map((product) => (
              <div key={product.id} className="rounded-xl bg-gray-50 p-2 dark:bg-gray-800/80">
                <div className="mb-2 h-14 rounded-lg sm:h-16" style={{ background: product.color }} />
                <p className="truncate text-[11px] font-medium text-gray-800 dark:text-gray-100">{product.name}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {store.sections.find((section) => section.id === "about")?.enabled ? (
        <p className="px-4 pb-4 text-sm leading-5 text-gray-600 dark:text-gray-300">{store.about}</p>
      ) : null}
      {store.sections.find((section) => section.id === "footer")?.enabled ? (
        <p className="border-t border-gray-100 bg-gray-50 px-4 py-3 text-[11px] text-gray-500 dark:border-gray-800 dark:bg-gray-950/40">{store.footer}</p>
      ) : null}
    </div>
  );
}

export default function StorePage() {
  const partner = usePartner();
  const navigate = useNavigate();
  const [mode, setMode] = useState("desktop");
  const store = partner.published;
  const domain = store.domain || partner.brand.domain;
  const storeUrl = `https://${domain}`;
  const statusTone =
    partner.brand.status === "Live"
      ? "bg-[#166534] text-white"
      : partner.brand.status === "In review"
        ? "bg-[#EE8802] text-white"
        : "bg-[#334155] text-white";

  return (
    <div>
      <PageHead
        title="My store"
        description="Live storefront for this brand. Theme, logo, banners, and domain changes go through Dukify technical support — not this panel."
      />

      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`${storeChip} ${statusTone}`}>{partner.brand.status}</span>
          <span className={`${storeChip} bg-[#001E55] text-white`}>View only</span>
          <a
            href={storeUrl}
            target="_blank"
            rel="noreferrer"
            className={`${storeChip} inline-flex items-center gap-1.5 text-[#001E55] ring-1 ring-[#E2E8F0] hover:bg-[#F7F9FC]`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {domain}
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="rounded-lg bg-[#001E55] px-3 py-1.5 text-xs font-semibold text-white"
            onClick={() => navigate("/brand/support/create?topic=Storefront")}
          >
            Request store change
          </button>
        </div>
      </div>

      <p className="mb-4 text-xs text-[#64748B]">
        <span className="font-semibold text-[#001E55]">{store.logoText || partner.brand.name}</span>
        <span className="mx-1.5">·</span>
        Checkout, tax, and shipping stay with Dukify
        <span className="mx-1.5">·</span>
        {store.publishedAt ? `Last update ${store.publishedAt}` : "Managed by Dukify technical team"}
      </p>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[#001E55] dark:text-white">How it looks live</h2>
          <p className="mt-0.5 text-xs text-[#64748B]">Desktop and mobile preview of the published storefront. You cannot edit it here.</p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            className={`${storeChip} inline-flex items-center gap-1.5 ${
              mode === "desktop" ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0]"
            }`}
            onClick={() => setMode("desktop")}
          >
            <Monitor className="h-3.5 w-3.5" />
            Desktop
          </button>
          <button
            type="button"
            className={`${storeChip} inline-flex items-center gap-1.5 ${
              mode === "mobile" ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0]"
            }`}
            onClick={() => setMode("mobile")}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
        </div>
      </div>

      <div className={mode === "mobile" ? "py-2" : ""}>
        <Preview store={store} products={partner.products} mode={mode} />
      </div>
    </div>
  );
}

StorePage.moduleId = "store";
