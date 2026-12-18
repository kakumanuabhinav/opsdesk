import { Link } from 'react-router-dom';
import PriorityBadge from './PriorityBadge.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function IncidentTable({ incidents = [], loading = false }) {
	if (loading) return <div className="table-state" role="status">Loading incidents...</div>;
	if (incidents.length === 0) {
		return <div className="empty-state"><strong>No incidents found</strong><span>Try changing your filters or report a new incident.</span></div>;
	}
	return (
		<div className="table-scroll">
			<table className="incident-table">
				<thead><tr><th>Incident</th><th>Priority</th><th>Status</th><th>Assigned to</th><th>Updated</th></tr></thead>
				<tbody>{incidents.map((incident) => (
					<tr key={incident._id}>
						<td><Link className="incident-link" to={`/incidents/${incident._id}`}><span className="incident-id">{incident.incidentId}</span><strong>{incident.title}</strong></Link></td>
						<td><PriorityBadge priority={incident.priority} /></td>
						<td><StatusBadge status={incident.status} /></td>
						<td>{incident.assignedTo?.name || <span className="muted">Unassigned</span>}</td>
						<td>{new Date(incident.updatedAt).toLocaleDateString()}</td>
					</tr>
				))}</tbody>
			</table>
		</div>
	);
}
