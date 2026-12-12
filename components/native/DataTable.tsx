// One table renderer for every content table (home, pricing, privacy):
// a scroll box, the caption, the columns, the rows, and the check date the
// copy carries, stated once beside the table.
import type { PageContent } from "../../lib/content";

type AnyTable = NonNullable<NonNullable<PageContent["sections"]>[number]["table"]>;

export function DataTable({ table }: { table: AnyTable }) {
  return (
    <figure className="ycc-table-fig">
      <div className="ss-scroll">
        <table>
          {table.caption ? <caption>{table.caption}</caption> : null}
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th key={column} scope="col">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, index) => (
              <tr key={row.recordKey ?? index}>
                {row.cells.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.lastCheckedAt ? (
        <small className="ycc-table-time">
          Checked{" "}
          <time dateTime={table.lastCheckedAt}>{table.lastCheckedAt}</time>
        </small>
      ) : null}
    </figure>
  );
}
