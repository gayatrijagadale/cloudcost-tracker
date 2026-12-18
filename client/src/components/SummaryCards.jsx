import { formatMoney } from '../constants';

export default function SummaryCards({ summary }) {
  return (
    <section className="cards">
      <div className="card card-total">
        <span className="card-label">Total monthly cost</span>
        <strong className="card-value">{formatMoney(summary.grandTotal)}</strong>
        <span className="card-note">excludes terminated resources</span>
      </div>
      {summary.byService.map((s) => (
        <div className="card" key={s._id}>
          <span className="card-label">{s._id}</span>
          <strong className="card-value">{formatMoney(s.total)}</strong>
          <span className="card-note">{s.count} resource{s.count === 1 ? '' : 's'}</span>
        </div>
      ))}
    </section>
  );
}
