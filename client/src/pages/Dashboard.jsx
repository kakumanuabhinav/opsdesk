import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/dashboard/StatCard.jsx';
import IncidentTable from '../components/incidents/IncidentTable.jsx';
import { getDashboardStats, getRecentIncidents } from '../services/incidentService.js';
import { getApiError } from '../services/api.js';

const emptyStats = { total: 0, open: 0, inProgress: 0, resolved: 0, critical: 0 };
const IncidentChart = lazy(() => import('../components/dashboard/IncidentChart.jsx'));

export default function Dashboard() {
	const [stats, setStats] = useState(emptyStats);
	const [byPriority, setByPriority] = useState([]);
	const [byStatus, setByStatus] = useState([]);
	const [recent, setRecent] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		let active = true;
		Promise.all([getDashboardStats(), getRecentIncidents({ limit: 6 })])
			.then(([statsResponse, recentResponse]) => {
				if (!active) return;
				setStats(statsResponse.data.data.stats);
				setByPriority(statsResponse.data.data.byPriority);
				setByStatus(statsResponse.data.data.byStatus);
				setRecent(recentResponse.data.data.incidents);
			})
			.catch((requestError) => { if (active) setError(getApiError(requestError)); })
			.finally(() => { if (active) setLoading(false); });
		return () => { active = false; };
	}, []);

	return (
		<div>
			<div className="page-heading">
				<div><div className="eyebrow">OPERATIONS OVERVIEW</div><h1>Incident dashboard</h1><p>Current workload and recent activity across your workspace.</p></div>
				<Link className="button button-primary" to="/incidents">View incidents</Link>
			</div>
			{error && <div className="alert alert-error" role="alert">{error}</div>}
			<div className="stat-grid" aria-live="polite">
				<StatCard label="Total incidents" value={loading ? '—' : stats.total} note="All accessible records" tone="blue" />
				<StatCard label="Open" value={loading ? '—' : stats.open} note="Awaiting triage" />
				<StatCard label="In progress" value={loading ? '—' : stats.inProgress} note="Actively being worked" tone="blue" />
				<StatCard label="Resolved" value={loading ? '—' : stats.resolved} note="Resolution recorded" tone="green" />
				<StatCard label="Critical priority" value={loading ? '—' : stats.critical} note="Requires attention" tone="red" />
			</div>
			<div className="chart-grid">
				<Suspense fallback={<div className="chart-panel chart-empty" role="status">Loading charts...</div>}>
					<IncidentChart title="Incidents by priority" data={byPriority} color="#2c75ce" />
					<IncidentChart title="Incidents by status" data={byStatus} color="#368d75" />
				</Suspense>
			</div>
			<section className="panel">
				<div className="panel-heading"><h2>Recent incidents</h2><Link to="/incidents">Open incident list</Link></div>
				<IncidentTable incidents={recent} loading={loading} />
			</section>
		</div>
	);
}
