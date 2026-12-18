import { useEffect, useState } from 'react';
import { SERVICES, STATUSES } from '../constants';
import { createResource, updateResource, errorMessage } from '../api/resources';

const EMPTY = { name: '', service: 'EC2', region: '', monthlyCost: '', status: 'running', owner: '' };

// Client-side checks give instant feedback; the server validates again.
function validate(form) {
  const errors = [];
  if (form.name.trim().length < 2) errors.push('Name must be at least 2 characters');
  if (!form.region.trim()) errors.push('Region is required');
  if (form.monthlyCost === '' || Number.isNaN(Number(form.monthlyCost))) errors.push('Monthly cost must be a number');
  else if (Number(form.monthlyCost) < 0) errors.push('Monthly cost cannot be negative');
  return errors;
}

export default function ResourceForm({ editing, onSaved, onCancel }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setErrors([]);
    setForm(editing ? { ...EMPTY, ...editing, monthlyCost: String(editing.monthlyCost), owner: editing.owner || '' } : EMPTY);
  }, [editing]);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const problems = validate(form);
    if (problems.length) return setErrors(problems);

    setSaving(true);
    setErrors([]);
    const payload = { ...form, monthlyCost: Number(form.monthlyCost) };
    try {
      if (editing) await updateResource(editing._id, payload);
      else await createResource(payload);
      setForm(EMPTY);
      onSaved();
    } catch (err) {
      setErrors([errorMessage(err)]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit resource' : 'Add resource'}</h2>
      <div className="grid">
        <label>Name<input value={form.name} onChange={update('name')} placeholder="web-server-1" /></label>
        <label>Service
          <select value={form.service} onChange={update('service')}>
            {SERVICES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Region<input value={form.region} onChange={update('region')} placeholder="ap-south-1" /></label>
        <label>Monthly cost (USD)<input type="number" min="0" step="0.01" value={form.monthlyCost} onChange={update('monthlyCost')} /></label>
        <label>Status
          <select value={form.status} onChange={update('status')}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Owner (optional)<input value={form.owner} onChange={update('owner')} placeholder="team or person" /></label>
      </div>

      {errors.length > 0 && (
        <ul className="errors">{errors.map((m) => <li key={m}>{m}</li>)}</ul>
      )}

      <div className="actions">
        <button type="submit" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add resource'}</button>
        {editing && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
