/** Shared data-table title cell — Invoice-style header with vertical dividers via CSS. */
export function TableTh({ children, align = "left", className = "" }) {
  return (
    <th scope="col" className={`p-0 ${className}`}>
      <div className={`th-inner ${align === "right" ? "justify-end" : ""}`}>{children}</div>
    </th>
  );
}

/** Rounded bordered shell around a data table. */
export function TableShell({ children, className = "" }) {
  return <div className={`app-data-table-shell ${className}`.trim()}>{children}</div>;
}

/** Map title strings/objects into a header row. */
export function TableTitleRow({ columns, alignLast = "left" }) {
  return (
    <tr>
      {columns.map((column, index) => {
        const label = typeof column === "string" ? column : column.label;
        const key = typeof column === "string" ? column : column.key || column.label;
        const align =
          typeof column === "object" && column.align
            ? column.align
            : index === columns.length - 1
              ? alignLast
              : "left";
        return (
          <TableTh key={key} align={align}>
            {label}
          </TableTh>
        );
      })}
    </tr>
  );
}
