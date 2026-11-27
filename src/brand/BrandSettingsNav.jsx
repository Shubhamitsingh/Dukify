import {
  Bell,
  Building2,
  FileText,
  Landmark,
  Lock,
  MapPin,
  Shield,
  Truck,
  UserRound,
  Users,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { pathFor } from "./nav";

const GROUPS = [
  {
    label: "Brand & storefront",
    items: [
      ["profile", "Brand profile", UserRound],
      ["store", "Store information", MapPin],
    ],
  },
  {
    label: "Business & contact",
    items: [
      ["business", "Business information", Building2],
      ["contact", "Contact information", UserRound],
    ],
  },
  {
    label: "Account & security",
    items: [
      ["security", "Account security", Shield],
      ["password", "Password", Lock],
      ["team", "Team members", Users],
    ],
  },
  {
    label: "Preferences",
    items: [
      ["preferences", "Notifications", Bell],
      ["shipping", "Shipping", Truck],
    ],
  },
  {
    label: "Money & legal",
    items: [
      ["bank", "Bank & settlement", Landmark],
      ["legal", "Legal documents", FileText],
    ],
  },
];

const allItems = GROUPS.flatMap((group) => group.items);

export function settingsSectionLabel(id) {
  return allItems.find(([sectionId]) => sectionId === id)?.[1] || "Settings";
}

function NavItem({ id, label, Icon, section }) {
  const active = section === id;
  return (
    <NavLink
      to={pathFor("settings", id)}
      className={({ isActive }) => {
        const on = isActive || active;
        return `group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] font-medium transition ${
          on
            ? "bg-leaf-50 text-[#161815] dark:bg-leaf-500/10 dark:text-white"
            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800/80 dark:hover:text-gray-200"
        }`;
      }}
    >
      {({ isActive }) => {
        const on = isActive || active;
        return (
          <>
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-md transition ${
                on
                  ? "bg-leaf-500/15 text-leaf-700 dark:bg-leaf-500/20 dark:text-leaf-300"
                  : "text-gray-400 group-hover:text-gray-500 dark:text-gray-500"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
            <span className="min-w-0 truncate leading-snug">{label}</span>
            {on ? <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-leaf-500" aria-hidden /> : null}
          </>
        );
      }}
    </NavLink>
  );
}

export default function BrandSettingsNav({ section }) {
  const navigate = useNavigate();

  return (
    <aside className="min-w-0 lg:w-[228px] lg:shrink-0">
      <nav className="hidden lg:block">
        <div className="sticky top-4 space-y-4 border-r border-gray-200/80 pr-4 dark:border-gray-800">
          {GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1 px-2 text-[11px] font-medium text-gray-400 dark:text-gray-500">{group.label}</p>
              <ul className="space-y-0.5">
                {group.items.map(([id, label, Icon]) => (
                  <li key={id}>
                    <NavItem id={id} label={label} Icon={Icon} section={section} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
      <label className="block lg:hidden">
        <span className="mb-1.5 block text-[13px] font-medium text-gray-500">Settings section</span>
        <select
          className="input-field"
          value={section}
          onChange={(event) => navigate(pathFor("settings", event.target.value))}
        >
          {GROUPS.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.items.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
    </aside>
  );
}