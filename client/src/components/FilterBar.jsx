import { SERVICES, STATUSES } from '../constants';

export default function FilterBar({ filters, setFilters }) {
  const update = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="filters">
      <input placeholder="Search by name..." value={filters.q} onChange={update('q')} />
      <select value={filters.service} onChange={update('service')}>
        <option value="">All services</option>
        {SERVICES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <select value={filters.status} onChange={update('status')}>
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
    </div>
  );
}
