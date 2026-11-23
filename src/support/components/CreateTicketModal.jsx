import { useMemo, useState } from "react";
import { Bookmark } from "lucide-react";
import { ModalShell } from "../../ui";
import { categoriesForType } from "../model";

const EMPTY = {
  requesterType: "brand",
  requesterName: "",
  brandName: "",
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  subject: "",
  category: "",
  priority: "Medium",
  description: "",
  assignedTo: "",
  relatedOrderId: "",
};

export function CreateTicketModal({ brands, agents, categories, initialType = "brand", onClose, onCreate }) {
  const [draft, setDraft] = useState({
    ...EMPTY,
    requesterType: initialType === "customer" ? "customer" : "brand",
  });
  const scopedCategories = useMemo(
    () => categoriesForType(categories, draft.requesterType),
    [categories, draft.requesterType],
  );

  const set = (key) => (event) => setDraft((current) => ({ ...current, [key]: event.target.value }));

  const canSubmit = draft.subject.trim() && draft.description.trim();

  const submit = (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    const category = draft.category || scopedCategories[0]?.name || "Other";
    const brandFallback = draft.brandName || (brands?.[0]?.name ?? "");
    const requesterName =
      draft.requesterName.trim() ||
      (draft.requesterType === "brand" ? brandFallback : draft.customerName.trim()) ||
      "Support requester";
    const agent = (agents || []).find((row) => row.id === draft.assignedTo);
    onCreate({
      ...draft,
      category,
      requesterName,
      brandName: draft.requesterType === "brand" ? brandFallback || requesterName : draft.brandName || null,
      customerName: draft.requesterType === "customer" ? draft.customerName || requesterName : null,
      assignedTo: agent?.id || null,
      assignedName: agent?.name || null,
      relatedOrderId: draft.relatedOrderId || null,
      priority: draft.priority || "Medium",
    });
  };

  return (
    <ModalShell
      title="New ticket"
      eyebrow="Support"
      align="left"
      size="md"
      onClose={onClose}
      className="max-w-lg"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="rounded-lg bg-[#F1F5F9] px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-[#E2E8F0] dark:bg-gray-800 dark:text-white"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="create-ticket-form"
            className="rounded-lg bg-[#001E55] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            disabled={!canSubmit}
          >
            Create ticket
          </button>
        </div>
      }
    >
      <p className="mb-4 flex items-center gap-2 text-[13px] text-[#64748B]">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#EEF3FA] text-[#001E55]">
          <Bookmark className="h-4 w-4" />
        </span>
        Our team replies within the hour on working days.
      </p>

      <form id="create-ticket-form" className="space-y-3" onSubmit={submit}>
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-[#0F172A] dark:text-white">Subject</span>
          <input
            className="input-field"
            value={draft.subject}
            onChange={set("subject")}
            placeholder="What do you need help with?"
            required
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-[#0F172A] dark:text-white">
              Order number <span className="font-normal text-[#94A3B8]">(optional)</span>
            </span>
            <input
              className="input-field"
              value={draft.relatedOrderId}
              onChange={set("relatedOrderId")}
              placeholder="#222094"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-[#0F172A] dark:text-white">Category</span>
            <select className="input-field" value={draft.category} onChange={set("category")}>
              <option value="">Select category</option>
              {scopedCategories.map((row) => (
                <option key={row.id} value={row.name}>
                  {row.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-[#0F172A] dark:text-white">Message</span>
          <textarea
            className="input-field min-h-32"
            value={draft.description}
            onChange={set("description")}
            placeholder="Add as much detail as you can."
            required
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-[#0F172A] dark:text-white">Requester type</span>
            <select
              className="input-field"
              value={draft.requesterType}
              onChange={(event) =>
                setDraft((current) => ({ ...current, requesterType: event.target.value, category: "" }))
              }
            >
              <option value="brand">Brand</option>
              <option value="customer">Customer</option>
            </select>
          </label>
          {draft.requesterType === "brand" ? (
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-[#0F172A] dark:text-white">Brand</span>
              <select className="input-field" value={draft.brandName} onChange={set("brandName")}>
                <option value="">Select brand</option>
                {(brands || []).map((brand) => (
                  <option key={brand.id} value={brand.name}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-[#0F172A] dark:text-white">Customer name</span>
              <input className="input-field" value={draft.customerName} onChange={set("customerName")} />
            </label>
          )}
        </div>
      </form>
    </ModalShell>
  );
}
