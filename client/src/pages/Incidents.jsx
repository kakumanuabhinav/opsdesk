import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button.jsx';
import IncidentForm from '../components/incidents/IncidentForm.jsx';
import IncidentTable from '../components/incidents/IncidentTable.jsx';
import Modal from '../components/common/Modal.jsx';
import { createIncident, getIncidents } from '../services/incidentService.js';
import { getApiError } from '../services/api.js';

const initialFilters = { search: '', status: '', priority: '', category: '' };

export default function Incidents() {
	const navigate = useNavigate();
	const [filters, setFilters] = useState(initialFilters);
	const [page, setPage] = useState(1);
	const [result, setResult] = useState({ incidents: [], pagination: { pages: 0, total: 0 } });
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [createOpen, setCreateOpen] = useState(false);

	useEffect(() => {
		let active = true;
		const timer = window.setTimeout(() => {
			setLoading(true);
			getIncidents({ ...filters, page, limit: 20 })
				.then(({ data }) => { if (active) { setResult(data.data); setError(''); } })
				.catch((requestError) => { if (active) setError(getApiError(requestError)); })
				.finally(() => { if (active) setLoading(false); });
		}, filters.search ? 250 : 0);
		return () => { active = false; window.clearTimeout(timer); };
	}, [filters, page]);

	function updateFilter(event) {
		setPage(1);
		setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
	}
	async function submitIncident(values) {
		try {
			const { data } = await createIncident(values);
			setCreateOpen(false);
			navigate(`/incidents/${data.data.incident._id}`, { state: { notice: 'Incident reported successfully' } });
		} catch (requestError) { throw getApiError(requestError); }
	}

	return (
		<div>
			<div className="page-heading">
				<div><div className="eyebrow">WORK QUEUE</div><h1>Incidents</h1><p>Search, prioritize, and track service issues.</p></div>
				<Button onClick={() => setCreateOpen(true)}>+ Report incident</Button>
			</div>
			{error && <div className="alert alert-error" role="alert">{error}</div>}
			<div className="filters-bar" role="search">
				<input className="search-filter" name="search" value={filters.search} onChange={updateFilter} placeholder="Search incidents" aria-label="Search incidents" />
				<select name="status" value={filters.status} onChange={updateFilter} aria-label="Filter by status"><option value="">All statuses</option>{['Open', 'In Progress', 'Resolved', 'Closed'].map((value) => <option key={value}>{value}</option>)}</select>
				<select name="priority" value={filters.priority} onChange={updateFilter} aria-label="Filter by priority"><option value="">All priorities</option>{['Critical', 'High', 'Medium', 'Low'].map((value) => <option key={value}>{value}</option>)}</select>
				<select name="category" value={filters.category} onChange={updateFilter} aria-label="Filter by category"><option value="">All categories</option>{['Server', 'Database', 'Network', 'Application', 'Security', 'Other'].map((value) => <option key={value}>{value}</option>)}</select>
			</div>
			<section className="panel">
				<div className="panel-heading"><h2>Incident records</h2><span className="muted">{result.pagination.total} total</span></div>
				<IncidentTable incidents={result.incidents} loading={loading} />
				{result.pagination.pages > 1 && <div className="pagination"><span>Page {page} of {result.pagination.pages}</span><div className="pagination-actions"><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button><button disabled={page >= result.pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>}
			</section>
			<Modal open={createOpen} title="Report an incident" onClose={() => setCreateOpen(false)} size="large">
				<IncidentForm onSubmit={submitIncident} onCancel={() => setCreateOpen(false)} submitLabel="Create incident" />
			</Modal>
		</div>
	);
}
