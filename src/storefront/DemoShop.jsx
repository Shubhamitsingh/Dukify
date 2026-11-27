import { useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { brands, defaultStorefront, products as catalogue } from "../brand/data/seed";

const HERO_IMG =
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80";

const PRODUCT_IMGS = [
  "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80",
];

const CATEGORY_IMGS = [
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1000&q=80",
];

function inr(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

function SoftImg({ src, alt, className, fallback }) {
  const [ok, setOk] = useState(true);
  if (!ok) {
    return (
      <div className={className} style={{ background: fallback || "#E8DFD6" }} aria-hidden="true" />
    );
  }
  return <img src={src} alt={alt || ""} className={className} onError={() => setOk(false)} />;
}

export function DemoShop() {
  const { brandId } = useParams();
  const [params] = useSearchParams();
  const embed = params.get("embed") === "1";

  const brand = useMemo(() => brands.find((row) => row.id === brandId) || brands[0], [brandId]);
  const store = useMemo(() => defaultStorefront(brand), [brand]);
  const featuredIds = brand.featured || [];
  const featured = featuredIds
    .map((id) => catalogue.find((product) => product.id === id))
    .filter(Boolean);
  const more = catalogue.filter((product) => brand.productIds?.includes(product.id) && !featuredIds.includes(product.id));
  const grid = [...featured, ...more].slice(0, 6);

  return (
    <div
      className={`bg-[#FAF7F2] text-[#1A1512] antialiased ${embed ? "min-h-full" : "min-h-screen"}`}
      style={{ fontFamily: "Georgia, 'Times New Roman', serif", colorScheme: "light" }}
    >
      <header
        className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3.5 text-white sm:px-8"
        style={{ background: store.color, fontFamily: "system-ui, sans-serif" }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-white/20 text-xs font-bold">
            {store.faviconText}
          </span>
          <strong className="truncate text-[16px] tracking-wide">{store.logoText}</strong>
        </div>
        <nav className="hidden gap-6 text-[13px] font-medium text-white/90 sm:flex">
          {(store.links || []).map((link) => (
            <span key={link.id}>{link.label}</span>
          ))}
        </nav>
        <div className="flex items-center gap-4 text-[12px] font-medium text-white/90" style={{ fontFamily: "system-ui, sans-serif" }}>
          <span>Search</span>
          <span>Bag</span>
          <span className="sm:hidden">Menu</span>
        </div>
      </header>

      <section className="relative overflow-hidden" style={{ background: `${store.color}18` }}>
        <SoftImg src={HERO_IMG} className="h-[360px] w-full object-cover sm:h-[520px]" fallback={`${store.color}33`} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A1512]/75 via-[#1A1512]/35 to-transparent" />
        <div className="absolute inset-0 flex items-end px-5 pb-10 sm:items-center sm:px-12 sm:pb-0">
          <div className="max-w-xl text-white">
            <p className="text-[12px] font-semibold tracking-[0.22em] uppercase opacity-90" style={{ fontFamily: "system-ui, sans-serif" }}>
              New season
            </p>
            <h1 className="mt-3 text-3xl leading-tight tracking-tight sm:text-5xl">{store.heroTitle}</h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85 sm:text-[16px]" style={{ fontFamily: "system-ui, sans-serif" }}>
              {store.heroText}
            </p>
            <button
              type="button"
              className="mt-6 rounded-full px-6 py-2.5 text-sm font-semibold text-white"
              style={{ background: store.color, fontFamily: "system-ui, sans-serif" }}
            >
              Shop now
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 px-4 py-6 sm:grid-cols-2 sm:gap-4 sm:px-8">
        {(store.banners || []).slice(0, 2).map((banner, index) => (
          <article key={banner.id} className="relative min-h-[9.5rem] overflow-hidden rounded-2xl sm:min-h-[11rem]">
            <SoftImg
              src={CATEGORY_IMGS[index % CATEGORY_IMGS.length]}
              className="absolute inset-0 h-full w-full object-cover"
              fallback={index === 0 ? "#9f1239" : "#78716c"}
            />
            <div className="absolute inset-0 bg-black/40" />
            <div className="absolute inset-0 flex flex-col justify-end p-5 text-white">
              <h2 className="text-xl tracking-tight">{banner.title}</h2>
              <p className="mt-1 text-xs text-white/85" style={{ fontFamily: "system-ui, sans-serif" }}>
                {banner.subtitle}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="px-4 pb-12 sm:px-8">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold tracking-[0.18em] text-[#9A8F86] uppercase" style={{ fontFamily: "system-ui, sans-serif" }}>
              Featured
            </p>
            <h2 className="mt-1 text-2xl tracking-tight">This week on the floor</h2>
          </div>
          <span className="text-xs font-semibold" style={{ color: store.color, fontFamily: "system-ui, sans-serif" }}>
            View all
          </span>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5">
          {grid.map((product, index) => (
            <article key={product.id} className="group">
              <div className="overflow-hidden rounded-xl" style={{ background: product.color || "#EFE8DF" }}>
                <SoftImg
                  src={PRODUCT_IMGS[index % PRODUCT_IMGS.length]}
                  alt={product.name}
                  className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  fallback={product.color}
                />
              </div>
              <div className="mt-3" style={{ fontFamily: "system-ui, sans-serif" }}>
                <p className="truncate text-sm font-medium text-[#1A1512]">{product.name}</p>
                <p className="mt-0.5 text-xs text-[#7A7168]">{product.category}</p>
                <p className="mt-1.5 text-sm font-semibold">{inr(brand.pricing?.[product.id] || product.suggestedRetail)}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-[#E8E0D6] px-4 py-10 sm:px-8" style={{ background: `${store.color}0A` }}>
        <h2 className="text-xl tracking-tight">About {brand.name}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C534C]" style={{ fontFamily: "system-ui, sans-serif" }}>
          {store.about}
        </p>
      </section>

      <footer
        className="border-t border-[#E8E0D6] bg-white px-4 py-5 text-center text-[12px] text-[#8A8078] sm:px-8"
        style={{ fontFamily: "system-ui, sans-serif" }}
      >
        {store.footer}
      </footer>
    </div>
  );
}
