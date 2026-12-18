import { formatMoney } from '../constants';

export default function ResourceTable({ items, onEdit, onDelete }) {
  if (items.length === 0) return <p className="empty">No resources found. Add one above.</p>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th><th>Service</th><th>Region</th><th>Cost / month</th><th>Status</th><th>Owner</th><th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r._id}>
              <td>{r.name}</td>
              <td>{r.service}</td>
              <td>{r.region}</td>
              <td>{formatMoney(r.monthlyCost)}</td>
              <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
              <td>{r.owner || '-'}</td>
              <td className="row-actions">
                <button className="secondary small" onClick={() => onEdit(r)}>Edit</button>
                <button className="danger small" onClick={() => onDelete(r)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
