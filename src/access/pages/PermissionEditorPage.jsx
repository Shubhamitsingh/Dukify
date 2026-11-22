import { useMemo, useState } from "react";
import { useAccess } from "../AccessContext";
import { listUsersPublic, updateUserAccess, getUserById } from "../directory";
import { PERMISSION_GROUPS, PERMISSIONS } from "../permissions";
import { ROLE_LABELS, ROLES, isBrandRole } from "../roles";
import { SCOPE_TYPES, SCOPE_LABELS } from "../scopes";
import { canGrantPermission } from "../authorize";
import { useStore } from "../../store";

const ROLE_ORDER = [
  ROLES.PLATFORM_OWNER,
  ROLES.PLATFORM_ADMIN,
  ROLES.INTERNAL_STAFF,
  ROLES.BRAND_OWNER,
  ROLES.BRAND_ADMIN,
  ROLES.BRAND_STAFF,
];

const chip =
  "rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";
const chipOn = "bg-[#001E55] text-white";
const chipOff = "text-[#64748B] ring-1 ring-[#E2E8F0] hover:bg-[#F7F9FC] dark:ring-gray-700 dark:hover:bg-gray-800";

function scopeText(scope, brands) {
  if (!scope) return "—";
  if (scope.type === SCOPE_TYPES.ALL_BRANDS) return "All brands";
  if (scope.type === SCOPE_TYPES.ASSIGNED_RECORDS) return "Assigned records";
  if (scope.type === SCOPE_TYPES.BRAND) {
    const id = scope.brandId || scope.brandIds?.[0];
    return brands.find((brand) => brand.id === id)?.name || "Single brand";
  }
  const names = (scope.brandIds || [])
    .map((id) => brands.find((brand) => brand.id === id)?.name)
    .filter(Boolean);
  return names.length ? names.join(", ") : "No brand selected";
}

export function PermissionEditorPage() {
  const { principal, can, scope: actorScope } = useAccess();
  const { db, toast } = useStore();
  const [tick, setTick] = useState(0);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("All");
  const [groupId, setGroupId] = useState("All");
  const users = useMemo(() => listUsersPublic(), [tick]);
  const editable = users.filter((user) => {
    if (user.role === ROLES.PLATFORM_OWNER && principal.role !== ROLES.PLATFORM_OWNER) return false;
    if (isBrandRole(principal.role)) {
      return isBrandRole(user.role) && user.scope?.brandId === actorScope.brandId;
    }
    return user.role === ROLES.INTERNAL_STAFF || user.role === ROLES.BRAND_STAFF || user.role === ROLES.PLATFORM_ADMIN || isBrandRole(user.role);
  });

  const [selectedId, setSelectedId] = useState(editable[0]?.id || "");
  const selected = getUserById(selectedId) || editable.find((user) => user.id === selectedId);
  const [draftPerms, setDraftPerms] = useState(null);
  const [draftScope, setDraftScope] = useState(null);

  const perms = draftPerms ?? selected?.permissions ?? [];
  const scope = draftScope ?? selected?.scope ?? { type: SCOPE_TYPES.SELECTED_BRANDS, brandIds: [] };
  const scopeLocked = selected?.role === ROLES.PLATFORM_OWNER || isBrandRole(selected?.role);
  const canAssign = can(PERMISSIONS.PERMISSIONS_ASSIGN);
  const sameList = (left, right) => {
    const a = [...(left || [])].sort();
    const b = [...(right || [])].sort();
    return a.length === b.length && a.every((item, index) => item === b[index]);
  };
  const dirty =
    (draftPerms !== null && !sameList(draftPerms, selected?.permissions)) ||
    (draftScope !== null &&
      (draftScope.type !== selected?.scope?.type || !sameList(draftScope.brandIds, selected?.scope?.brandIds)));

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return editable.filter((user) => {
      if (role !== "All" && user.role !== role) return false;
      if (!needle) return true;
      return [user.name, user.email, ROLE_LABELS[user.role]].join(" ").toLowerCase().includes(needle);
    });
  }, [editable, query, role]);

  const permissionRows = useMemo(() => {
    const groups = groupId === "All" ? PERMISSION_GROUPS : PERMISSION_GROUPS.filter((group) => group.id === groupId);
    return groups.flatMap((group) => group.permissions.map((item) => ({ ...item, group: group.label })));
  }, [groupId]);

  const onSelect = (id) => {
    setSelectedId(id);
    setDraftPerms(null);
    setDraftScope(null);
    setGroupId("All");
  };

  const togglePerm = (id) => {
    if (!canGrantPermission(principal, id) && principal.role !== ROLES.PLATFORM_OWNER) {
      toast("You cannot grant that permission.");
      return;
    }
    setDraftPerms((prev) => {
      const base = prev ?? selected?.permissions ?? [];
      return base.includes(id) ? base.filter((item) => item !== id) : [...base, id];
    });
  };

  const save = () => {
    if (!selected) return;
    const result = updateUserAccess(principal, selected.id, { permissions: perms, scope });
    if (!result.ok) toast(result.error);
    else {
      toast("Permissions and scope saved");
      setDraftPerms(null);
      setDraftScope(null);
      setTick((value) => value + 1);
    }
  };

  if (!can(PERMISSIONS.PERMISSIONS_ASSIGN) && !can(PERMISSIONS.USERS_VIEW)) {
    return <div className="py-20 text-center text-sm text-[#64748B]">You cannot open the permission editor.</div>;
  }

  return (
    <section>
      <h2 className="sr-only">Roles and permissions</h2>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by role">
          {["All", ...ROLE_ORDER].map((item) => {
            const count = item === "All" ? editable.length : editable.filter((user) => user.role === item).length;
            const selectedTab = role === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={selectedTab}
                onClick={() => setRole(item)}
                className={`${chip} ${selectedTab ? chipOn : chipOff}`}
              >
                {item === "All" ? "All" : ROLE_LABELS[item]}
                <span className={`ml-1.5 tabular-nums ${selectedTab ? "text-white/80" : "text-[#94A3B8]"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <label className="block text-xs font-medium text-[#64748B]">
          <span className="sr-only">Search people</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or email"
            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 sm:w-64 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-max min-w-full border-collapse text-left text-sm">
          <caption className="sr-only">People who can be granted access</caption>
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
              {["Name", "Email", "Role", "Scope", "Grants"].map((column) => (
                <th key={column} scope="col" className={`px-3 py-2.5 font-semibold whitespace-nowrap first:pl-0 ${column === "Grants" ? "text-right" : ""}`}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-10 text-center text-sm text-[#64748B]">
                  No person in this role.
                </td>
              </tr>
            ) : (
              visible.map((user) => {
                const active = user.id === selectedId;
                const grantCount = user.id === selectedId ? perms.length : (user.permissions || []).length;
                return (
                  <tr
                    key={user.id}
                    className={`cursor-pointer border-b border-[#EEF2F6] dark:border-gray-800 ${active ? "bg-[#F7F9FC] dark:bg-gray-800/60" : "hover:bg-[#F7F9FC] dark:hover:bg-gray-800"}`}
                    onClick={() => onSelect(user.id)}
                  >
                    <td className="py-2.5 pr-3 pl-0 font-semibold whitespace-nowrap text-[#161815] dark:text-white">{user.name}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{user.email}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{ROLE_LABELS[user.role]}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{scopeText(user.id === selectedId ? scope : user.scope, db.brands)}</td>
                    <td className="px-3 py-2.5 text-right font-medium tabular-nums whitespace-nowrap text-[#001E55] dark:text-white">{grantCount}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {selected ? (
        <div className="mt-6 border-t border-[#E2E8F0] pt-4 dark:border-gray-700">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#161815] dark:text-white">{selected.name}</p>
              <p className="text-xs text-[#64748B]">
                {ROLE_LABELS[selected.role]} · {selected.email}
                {dirty ? " · Unsaved" : ""}
              </p>
            </div>
            {canAssign ? (
              <button
                type="button"
                onClick={save}
                className="rounded-lg bg-[#001E55] px-3 py-1.5 text-xs font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]"
              >
                Save
              </button>
            ) : null}
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Data scope">
            {Object.entries(SCOPE_LABELS).map(([key, label]) => {
              const on = scope.type === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  disabled={scopeLocked}
                  onClick={() =>
                    setDraftScope({
                      ...scope,
                      type: key,
                      brandIds: key === SCOPE_TYPES.ALL_BRANDS ? [] : scope.brandIds || [],
                    })
                  }
                  className={`${chip} disabled:cursor-not-allowed disabled:opacity-50 ${on ? chipOn : chipOff}`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {scope.type === SCOPE_TYPES.SELECTED_BRANDS ? (
            <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Brands in scope">
              {db.brands.map((brand) => {
                const on = (scope.brandIds || []).includes(brand.id);
                return (
                  <button
                    key={brand.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setDraftScope({
                        ...scope,
                        brandIds: on ? scope.brandIds.filter((id) => id !== brand.id) : [...(scope.brandIds || []), brand.id],
                      })
                    }
                    className={`${chip} ${on ? chipOn : chipOff}`}
                  >
                    {brand.name}
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Permission group">
            {["All", ...PERMISSION_GROUPS.map((group) => group.id)].map((item) => {
              const group = PERMISSION_GROUPS.find((entry) => entry.id === item);
              const ids = item === "All" ? PERMISSION_GROUPS.flatMap((entry) => entry.permissions.map((permission) => permission.id)) : group.permissions.map((permission) => permission.id);
              const granted = ids.filter((id) => perms.includes(id)).length;
              const on = groupId === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setGroupId(item)}
                  className={`${chip} ${on ? chipOn : chipOff}`}
                >
                  {item === "All" ? "All grants" : group.label}
                  <span className={`ml-1.5 tabular-nums ${on ? "text-white/80" : "text-[#94A3B8]"}`}>
                    {granted}/{ids.length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto">
            <table className="w-max min-w-full border-collapse text-left text-sm">
              <caption className="sr-only">Permissions for {selected.name}</caption>
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
                  {groupId === "All" ? <th scope="col" className="py-2.5 pr-3 pl-0 font-semibold whitespace-nowrap">Group</th> : null}
                  <th scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap first:pl-0">Permission</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap">Key</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">Grant</th>
                </tr>
              </thead>
              <tbody>
                {permissionRows.map((item) => {
                  const checked = perms.includes(item.id);
                  const grantable = principal.role === ROLES.PLATFORM_OWNER || canGrantPermission(principal, item.id);
                  return (
                    <tr key={item.id} className="border-b border-[#EEF2F6] dark:border-gray-800">
                      {groupId === "All" ? <td className="py-2.5 pr-3 pl-0 whitespace-nowrap text-[#64748B]">{item.group}</td> : null}
                      <td className="px-3 py-2.5 font-medium whitespace-nowrap text-[#161815] dark:text-white">{item.label}</td>
                      <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap text-[#64748B]">{item.id}</td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          aria-pressed={checked}
                          disabled={!canAssign || !grantable}
                          onClick={() => togglePerm(item.id)}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802] disabled:cursor-not-allowed disabled:opacity-40 ${
                            checked ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0]"
                          }`}
                        >
                          {checked ? "On" : "Off"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-sm text-[#64748B]">Select a person to edit grants.</p>
      )}
    </section>
  );
}
