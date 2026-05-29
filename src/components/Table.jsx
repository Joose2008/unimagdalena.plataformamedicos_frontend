export default function Table({ columns, data = [], actions }) {
  if (!Array.isArray(data) || !data.length)
    return <p className="text-gray-400 text-sm mt-4">No hay registros.</p>;

  return (
    <div className="overflow-x-auto mt-4 rounded-xl border border-gray-200">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 text-left">{col.label}</th>
            ))}
            {actions && <th className="px-4 py-3 text-left">Acciones</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((row, i) => (
            <tr key={i} className="hover:bg-gray-50">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-gray-700">
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </td>
              ))}
              {actions && <td className="px-4 py-3 space-x-2">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}