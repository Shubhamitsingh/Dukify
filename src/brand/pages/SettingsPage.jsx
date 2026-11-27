import { useState } from "react";
import { Building2, FileText, Lock, MapPin, Shield, Truck, UserRound } from "lucide-react";
import { BrandShippingSettings } from "../../delivery/BrandShippingSettings";
import { documents } from "../data/seed";
import { usePartner } from "../store";
import { Drawer, Field, Modal, PageHead, Status, Surface } from "../ui";

const copy = {
  profile: ["Brand profile", "Public name and story customers see on your storefront."],
  business: ["Business information", "Legal entity details used on invoices. GST edits are demo-only."],
  contact: ["Contact information", "Who Dukify should call for this brand."],
  store: ["Store information", "City, focus, and the published domain."],
  security: ["Account security", "This browser session. Two-factor authentication is requested, not switched on locally."],
  password: ["Password", "Updates the demo password stored in this browser."],
  team: ["Team members", "Seats appear only when the brand has team access enabled."],
  preferences: ["Notification preferences", "Which notice types this demo login wants to emphasise."],
  bank: ["Bank and settlement details", "The account is masked. Confirm before replacing it."],
  legal: ["Legal documents", "Verified files held by Dukify. This demo shows the record, not the file."],
  shipping: ["Shipping preferences", "Choose the delivery partners Dukify has enabled for this brand."],
};

function SettingsShell({ children, actions }) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      {children}
      {actions ? (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#E2E8F0] pt-4 dark:border-gray-800">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

function ProfileHero({ brand }) {
  const mark = (brand.name || "B").slice(0, 1).toUpperCase();
  return (
    <div className="mb-5 flex flex-wrap items-center gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-4 dark:border-gray-700 dark:bg-gray-900/60">
      <span
        className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-lg font-bold text-white shadow-sm"
        style={{ background: brand.color || "#001E55" }}
      >
        {mark}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="truncate text-base font-semibold text-[#001E55] dark:text-white">{brand.name}</h2>
          <Status value={brand.status} />
        </div>
        <p className="mt-0.5 truncate text-sm text-[#64748B]">{brand.focus}</p>
        <p className="mt-1 truncate text-xs text-[#94A3B8]">{brand.domain || brand.email}</p>
      </div>
    </div>
  );
}

export default function SettingsPage({ section }) {
  const partner = usePartner();
  const brand = partner.brand;
  const [title, description] = copy[section] || ["Settings", "Brand account settings for this demo login."];
  const [profile, setProfile] = useState({ name: brand.name, about: brand.about, focus: brand.focus });
  const [business, setBusiness] = useState({ legalName: brand.legalName, gstin: brand.gstin });
  const [contact, setContact] = useState({ contactName: brand.contactName, phone: brand.phone, email: brand.email });
  const [seen, setSeen] = useState(brand.id);
  const [password, setPassword] = useState({ current: "", next: "", confirm: "" });
  const [passwordError, setPasswordError] = useState("");
  const [member, setMember] = useState({ name: "", email: "", role: "Marketing" });
  const [memberError, setMemberError] = useState("");
  const [prefs, setPrefs] = useState(partner.prefs);
  const [bank, setBank] = useState(brand.bank);
  const [confirmBank, setConfirmBank] = useState(false);
  const [doc, setDoc] = useState(null);
  const [removeId, setRemoveId] = useState(null);

  if (seen !== brand.id) {
    setSeen(brand.id);
    setProfile({ name: brand.name, about: brand.about, focus: brand.focus });
    setBusiness({ legalName: brand.legalName, gstin: brand.gstin });
    setContact({ contactName: brand.contactName, phone: brand.phone, email: brand.email });
    setPrefs(partner.prefs);
    setBank(brand.bank);
  }

  return (
    <div>
      <PageHead title={title} description={description} />

      {section === "shipping" ? (
        <SettingsShell>
          <Surface padded>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#001E55] dark:text-white">
              <Truck className="h-4 w-4 text-[#64748B]" />
              Delivery partners
            </div>
            <BrandShippingSettings />
          </Surface>
        </SettingsShell>
      ) : null}

      {section === "profile" ? (
        <SettingsShell
          actions={
            <button type="button" className="btn-primary" onClick={() => partner.saveProfile(profile)}>
              Save profile
            </button>
          }
        >
          <ProfileHero brand={brand} />
          <Surface padded>
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[#001E55] dark:text-white">
              <UserRound className="h-4 w-4 text-[#64748B]" />
              Public details
            </div>
            <div className="grid gap-4">
              <Field label="Brand name">
                <input
                  className="input-field"
                  value={profile.name}
                  onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                />
              </Field>
              <Field label="Focus">
                <input
                  className="input-field"
                  value={profile.focus}
                  onChange={(event) => setProfile({ ...profile, focus: event.target.value })}
                  placeholder="e.g. Contemporary ethnic"
                />
              </Field>
              <Field label="About">
                <textarea
                  className="input-field min-h-32"
                  value={profile.about}
                  onChange={(event) => setProfile({ ...profile, about: event.target.value })}
                  placeholder="Short story customers see on your storefront."
                />
              </Field>
            </div>
          </Surface>
        </SettingsShell>
      ) : null}

      {section === "business" ? (
        <SettingsShell
          actions={
            <button type="button" className="btn-primary" onClick={() => partner.saveProfile(business)}>
              Save business details
            </button>
          }
        >
          <Surface padded>
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[#001E55] dark:text-white">
              <Building2 className="h-4 w-4 text-[#64748B]" />
              Legal entity
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Legal name">
                <input className="input-field" value={business.legalName} onChange={(event) => setBusiness({ ...business, legalName: event.target.value })} />
              </Field>
              <Field label="GSTIN">
                <input className="input-field" value={business.gstin} onChange={(event) => setBusiness({ ...business, gstin: event.target.value })} />
              </Field>
            </div>
          </Surface>
        </SettingsShell>
      ) : null}

      {section === "contact" ? (
        <SettingsShell
          actions={
            <button type="button" className="btn-primary" onClick={() => partner.saveProfile(contact)}>
              Save contact
            </button>
          }
        >
          <Surface padded>
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[#001E55] dark:text-white">
              <UserRound className="h-4 w-4 text-[#64748B]" />
              Primary contact
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Contact name">
                <input className="input-field" value={contact.contactName} onChange={(event) => setContact({ ...contact, contactName: event.target.value })} />
              </Field>
              <Field label="Phone">
                <input className="input-field" value={contact.phone} onChange={(event) => setContact({ ...contact, phone: event.target.value })} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Email">
                  <input className="input-field" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} />
                </Field>
              </div>
            </div>
          </Surface>
        </SettingsShell>
      ) : null}

      {section === "store" ? (
        <SettingsShell>
          <Surface padded>
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[#001E55] dark:text-white">
              <MapPin className="h-4 w-4 text-[#64748B]" />
              Published store
            </div>
            <dl className="divide-y divide-[#EEF2F6] text-sm dark:divide-gray-800">
              <div className="flex items-center justify-between gap-3 py-3 first:pt-0">
                <dt className="text-[#64748B]">Status</dt>
                <dd>
                  <Status value={brand.status} />
                </dd>
              </div>
              <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:justify-between">
                <dt className="text-[#64748B]">City</dt>
                <dd className="break-words font-medium text-[#001E55] dark:text-white">{brand.address}</dd>
              </div>
              <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:justify-between">
                <dt className="text-[#64748B]">Domain</dt>
                <dd className="break-all font-medium text-[#001E55] dark:text-white">{partner.published.domain}</dd>
              </div>
              <div className="flex justify-between gap-3 py-3 last:pb-0">
                <dt className="text-[#64748B]">Partner since</dt>
                <dd className="font-medium text-[#001E55] dark:text-white">{brand.since}</dd>
              </div>
            </dl>
          </Surface>
        </SettingsShell>
      ) : null}

      {section === "security" ? (
        <SettingsShell>
          <Surface padded>
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[#001E55] dark:text-white">
              <Shield className="h-4 w-4 text-[#64748B]" />
              Session
            </div>
            <p className="text-sm text-[#334155] dark:text-gray-200">Signed in as {brand.email}. Session is stored in this browser only.</p>
            <p className="mt-2 text-sm text-[#64748B]">
              {partner.twoFa ? "A 2FA request is on file for the security team." : "Two-factor authentication is not enabled."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn-primary" onClick={partner.requestTwoFa} disabled={partner.twoFa}>
                Request 2FA
              </button>
              <button type="button" className="btn-soft" onClick={partner.resetDemo}>
                Reset demo data
              </button>
              <button
                type="button"
                className="btn-soft"
                onClick={() => {
                  localStorage.removeItem("pahachan-unified-session");
                  localStorage.removeItem("pahachan-partner-session");
                  localStorage.removeItem("pahachan-session");
                  window.location.assign("/");
                }}
              >
                Log out
              </button>
            </div>
          </Surface>
        </SettingsShell>
      ) : null}

      {section === "password" ? (
        <SettingsShell
          actions={
            <button
              type="button"
              className="btn-primary"
              onClick={() => setPasswordError(partner.changePassword(password.next, password.confirm, password.current))}
            >
              Update demo password
            </button>
          }
        >
          <Surface padded>
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[#001E55] dark:text-white">
              <Lock className="h-4 w-4 text-[#64748B]" />
              Change password
            </div>
            <div className="grid max-w-md gap-4">
              <Field label="Current password" error={passwordError}>
                <input className="input-field" type="password" value={password.current} onChange={(event) => setPassword({ ...password, current: event.target.value })} />
              </Field>
              <Field label="New password">
                <input className="input-field" type="password" value={password.next} onChange={(event) => setPassword({ ...password, next: event.target.value })} />
              </Field>
              <Field label="Confirm">
                <input className="input-field" type="password" value={password.confirm} onChange={(event) => setPassword({ ...password, confirm: event.target.value })} />
              </Field>
            </div>
          </Surface>
        </SettingsShell>
      ) : null}

      {section === "team" ? (
        <SettingsShell
          actions={
            brand.teamEnabled ? (
              <button type="button" className="btn-primary" onClick={() => setMemberError(partner.addMember(member))}>
                Add teammate
              </button>
            ) : null
          }
        >
          <Surface padded>
            {brand.teamEnabled ? (
              <>
                <ul className="mb-5 divide-y divide-[#EEF2F6] dark:divide-gray-800">
                  {brand.team.map((person) => (
                    <li key={person.id} className="flex flex-col gap-2 py-3 text-sm first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                      <span className="min-w-0">
                        <span className="font-medium text-[#001E55] dark:text-white">{person.name}</span>
                        <span className="block break-all text-xs text-[#64748B]">
                          {person.email} · {person.role}
                        </span>
                      </span>
                      {person.role === "Owner" ? null : (
                        <button type="button" className="btn-soft w-fit" onClick={() => setRemoveId(person.id)}>
                          Remove
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Name" error={memberError}>
                    <input className="input-field" value={member.name} onChange={(event) => setMember({ ...member, name: event.target.value })} />
                  </Field>
                  <Field label="Email">
                    <input className="input-field" value={member.email} onChange={(event) => setMember({ ...member, email: event.target.value })} />
                  </Field>
                  <Field label="Role">
                    <select className="input-field" value={member.role} onChange={(event) => setMember({ ...member, role: event.target.value })}>
                      <option>Marketing</option>
                      <option>Analyst</option>
                    </select>
                  </Field>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#64748B]">Team access is not enabled for {brand.name}. Dukify turns this on per agreement.</p>
            )}
          </Surface>
        </SettingsShell>
      ) : null}

      {section === "preferences" ? (
        <SettingsShell
          actions={
            <button type="button" className="btn-primary" onClick={() => partner.savePrefs(prefs)}>
              Save preferences
            </button>
          }
        >
          <Surface padded>
            <div className="space-y-2">
              {Object.entries(prefs).map(([key, value]) => (
                <label
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-sm capitalize dark:border-gray-700"
                >
                  {key}
                  <input type="checkbox" checked={value} onChange={(event) => setPrefs({ ...prefs, [key]: event.target.checked })} />
                </label>
              ))}
            </div>
          </Surface>
        </SettingsShell>
      ) : null}

      {section === "bank" ? (
        <SettingsShell
          actions={
            <button type="button" className="btn-primary" onClick={() => setConfirmBank(true)}>
              Save settlement account
            </button>
          }
        >
          <Surface padded>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Account name">
                <input className="input-field" value={bank.holder} onChange={(event) => setBank({ ...bank, holder: event.target.value })} />
              </Field>
              <Field label="Bank">
                <input className="input-field" value={bank.bank} onChange={(event) => setBank({ ...bank, bank: event.target.value })} />
              </Field>
              <Field label="Masked account">
                <input className="input-field" value={bank.account} onChange={(event) => setBank({ ...bank, account: event.target.value })} />
              </Field>
              <Field label="IFSC">
                <input className="input-field" value={bank.ifsc} onChange={(event) => setBank({ ...bank, ifsc: event.target.value })} />
              </Field>
            </div>
          </Surface>
        </SettingsShell>
      ) : null}

      {section === "legal" ? (
        <SettingsShell>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((item) => (
              <Surface key={item.id} padded>
                <div className="mb-2 flex items-start gap-2">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                  <h3 className="text-sm font-semibold text-[#001E55] dark:text-white">{item.name}</h3>
                </div>
                <Status value={item.status} />
                <p className="mt-2 text-xs text-[#64748B]">Updated {item.updated}</p>
                <button type="button" className="btn-soft mt-3" onClick={() => setDoc(item)}>
                  View record
                </button>
              </Surface>
            ))}
          </div>
        </SettingsShell>
      ) : null}

      {confirmBank ? (
        <Modal
          title="Replace settlement account?"
          body="This demo stores the new account in the browser. It does not notify a bank."
          confirmLabel="Save"
          onClose={() => setConfirmBank(false)}
          onConfirm={() => {
            partner.saveBank(bank);
            setConfirmBank(false);
          }}
        />
      ) : null}
      {removeId ? (
        <Modal
          title="Remove teammate?"
          body="They disappear from this demo team list."
          danger
          confirmLabel="Remove"
          onClose={() => setRemoveId(null)}
          onConfirm={() => {
            partner.removeMember(removeId);
            setRemoveId(null);
          }}
        />
      ) : null}
      {doc ? (
        <Drawer title={doc.name} onClose={() => setDoc(null)}>
          <p className="text-sm">
            Status {doc.status}. The signed file stays with Dukify records. This panel is the demo index entry only.
          </p>
        </Drawer>
      ) : null}
    </div>
  );
}

SettingsPage.moduleId = "settings";
