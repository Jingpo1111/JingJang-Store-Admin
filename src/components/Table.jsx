import { Fragment } from 'react';

export function MessageRow({ columns, children, color = '#94a3b8', padding = 25 }) {
  return (
    <tr>
      <td colSpan={columns} style={{ textAlign: 'center', padding, color }}>{children}</td>
    </tr>
  );
}

// Table with its loading / error / empty states.
export default function Table({ bodyId, headers, rows, renderRow, loading, error, empty }) {
  const columns = headers.length;
  let body;
  if (error) body = <MessageRow columns={columns} color="red">{error}</MessageRow>;
  else if (!rows) body = <MessageRow columns={columns} color="inherit" padding={30}>{loading}</MessageRow>;
  else if (rows.length === 0) body = <MessageRow columns={columns}>{empty}</MessageRow>;
  else body = rows.map((row, i) => <Fragment key={row.id ?? row.orderId ?? row.userId ?? i}>{renderRow(row)}</Fragment>);

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            {headers.map((header) => (
              typeof header === 'string'
                ? <th key={header}>{header}</th>
                : <th key={header.label} style={{ width: header.width }}>{header.label}</th>
            ))}
          </tr>
        </thead>
        <tbody id={bodyId}>{body}</tbody>
      </table>
    </div>
  );
}
