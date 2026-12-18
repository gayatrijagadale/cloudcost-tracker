import { useState } from 'react';
import useResources from './hooks/useResources';
import { deleteResource, errorMessage } from './api/resources';
import SummaryCards from './components/SummaryCards';
import FilterBar from './components/FilterBar';
import ResourceForm from './components/ResourceForm';
import ResourceTable from './components/ResourceTable';

export default function App() {
  const { items, summary, filters, setFilters, loading, error, reload } = useResources();
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState('');

  const handleDelete = async (resource) => {
    if (!window.confirm(`Delete "${resource.name}"?`)) return;
    setActionError('');
    try {
      await deleteResource(resource._id);
      if (editing?._id === resource._id) setEditing(null);
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  };

  const handleSaved = () => {
    setEditing(null);
    reload();
  };

  return (
    <div className="container">
      <header>
        <h1>CloudCost Tracker</h1>
        <p>Keep track of your cloud resources and what they cost each month.</p>
      </header>

      <SummaryCards summary={summary} />
      <ResourceForm editing={editing} onSaved={handleSaved} onCancel={() => setEditing(null)} />

      <h2>Resources</h2>
      <FilterBar filters={filters} setFilters={setFilters} />

      {(error || actionError) && <div className="banner">{error || actionError}</div>}
      {loading ? <p className="empty">Loading...</p> : (
        <ResourceTable items={items} onEdit={(r) => { setEditing(r); window.scrollTo({ top: 0, behavior: 'smooth' }); }} onDelete={handleDelete} />
      )}
    </div>
  );
}
