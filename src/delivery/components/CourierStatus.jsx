const tones = {
  Connected: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900",
  "Not Connected": "bg-gray-50 text-gray-500 ring-gray-200 dark:bg-gray-900 dark:text-gray-400 dark:ring-gray-700",
  Testing: "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:ring-sky-900",
  Error: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900",
};

export function CourierStatus({ value }) {
  const tone = tones[value] || tones["Not Connected"];
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[12px] font-semibold ring-1 ring-inset ${tone}`}>
      {value || "Not Connected"}
    </span>
  );
}
