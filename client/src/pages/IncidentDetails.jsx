import { useCallback, useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/common/Button.jsx';
import IncidentForm from '../components/incidents/IncidentForm.jsx';
import Modal from '../components/common/Modal.jsx';
import PriorityBadge from '../components/incidents/PriorityBadge.jsx';
import StatusBadge from '../components/incidents/StatusBadge.jsx';
import { AuthContext } from '../context/AuthContext.jsx';
import {
	addIncidentComment,
	assignIncident,
	deleteIncident,
	getEngineers,
	getIncident,
	updateIncident,
	updateIncidentStatus,
} from '../services/incidentService.js';
import { getApiError } from '../services/api.js';

const transitions = {
	Open: ['In Progress', 'Closed'],
	'In Progress': ['Open', 'Resolved', 'Closed'],
	Resolved: ['In Progress', 'Closed'],
	Closed: [],
};

export default function IncidentDetails() {
	const { id } = useParams();
	const location = useLocation();
	const navigate = useNavigate();
	const { user } = useContext(AuthContext);
	const [incident, setIncident] = useState(null);
	const [engineers, setEngineers] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [notice, setNotice] = useState(location.state?.notice || '');
	const [comment, setComment] = useState('');
	const [status, setStatus] = useState('');
	const [resolutionNotes, setResolutionNotes] = useState('');
	const [working, setWorking] = useState(false);
	const [editing, setEditing] = useState(false);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const isAdmin = user?.role === 'admin';
	const isAssigned = incident?.assignedTo?._id === user?._id;

	const load = useCallback(async () => {
		setLoading(true);
		try {
			const [{ data }, engineerResponse] = await Promise.all([
				getIncident(id),
				isAdmin ? getEngineers() : Promise.resolve({ data: { data: { engineers: [] } } }),
			]);
			setIncident(data.data.incident);
			setStatus(data.data.incident.status);
			setResolutionNotes(data.data.incident.resolutionNotes || '');
			setEngineers(engineerResponse.data.data.engineers);
			setError('');
		} catch (requestError) { setError(getApiError(requestError)); }
		finally { setLoading(false); }
	}, [id, isAdmin]);

	useEffect(() => { load(); }, [load]);

	async function updateStatus(event) {
		event.preventDefault();
		setWorking(true);
		setError('');
		try { const { data } = await updateIncidentStatus(id, { status, resolutionNotes }); setIncident(data.data.incident); setNotice('Incident status updated'); }
		catch (requestError) { setError(getApiError(requestError)); }
		finally { setWorking(false); }
	}

	async function postComment(event) {
		event.preventDefault();
		if (!comment.trim()) return;
		setWorking(true);
		setError('');
		try {
			const { data } = await addIncidentComment(id, comment.trim());
			setIncident(data.data.incident);
			setComment('');
			setNotice('Comment added');
		} catch (requestError) { setError(getApiError(requestError)); }
		finally { setWorking(false); }
	}

	async function saveDetails(values) {
		try {
			const { data } = await updateIncident(id, values);
			setIncident(data.data.incident);
			setNotice('Incident details updated');
			setEditing(false);
		} catch (requestError) { throw getApiError(requestError); }
	}

	async function changeAssignee(event) {
		setWorking(true);
		setError('');
		try {
			const assignedTo = event.target.value || null;
			const { data } = await assignIncident(id, assignedTo);
			setIncident(data.data.incident);
			setNotice('Assignment updated');
		} catch (requestError) { setError(getApiError(requestError)); }
		finally { setWorking(false); }
	}

	async function removeIncident() {
		setWorking(true);
		try { await deleteIncident(id); navigate('/incidents', { replace: true }); }
		catch (requestError) { setError(getApiError(requestError)); setConfirmDelete(false); }
		finally { setWorking(false); }
	}

	if (loading) return <div className="table-state" role="status">Loading incident...</div>;
	if (!incident) return <div><Link className="detail-back" to="/incidents">Back to incidents</Link><div className="alert alert-error" role="alert">{error || 'Incident not found'}</div></div>;
	const mayUpdateStatus = isAdmin || isAssigned;

	return (
		<div>
			<Link className="detail-back" to="/incidents">← All incidents</Link>
			{error && <div className="alert alert-error" role="alert">{error}</div>}
			{notice && <div className="alert alert-success" role="status">{notice}</div>}
			<div className="page-heading detail-title">
				<div><span className="incident-id">{incident.incidentId}</span><h1>{incident.title}</h1><div className="badge-row"><PriorityBadge priority={incident.priority} /><StatusBadge status={incident.status} /></div></div>
				{isAdmin && <div className="detail-actions"><Button variant="secondary" onClick={() => setEditing(true)}>Edit incident</Button><Button variant="danger" onClick={() => setConfirmDelete(true)}>Delete</Button></div>}
			</div>
			<div className="detail-grid">
				<div className="detail-main">
					<section className="panel side-section">
						<h2>Description</h2><div className="detail-description">{incident.description}</div>
						<div className="detail-meta">
							<div><span className="meta-label">Category</span><span className="meta-value">{incident.category}</span></div>
							<div><span className="meta-label">Reported by</span><span className="meta-value">{incident.createdBy?.name || 'Unknown'}</span></div>
							<div><span className="meta-label">Created</span><span className="meta-value">{new Date(incident.createdAt).toLocaleString()}</span></div>
							<div><span className="meta-label">Last updated</span><span className="meta-value">{new Date(incident.updatedAt).toLocaleString()}</span></div>
						</div>
						{incident.resolutionNotes && <div className="resolution-box"><strong>Resolution notes</strong><br />{incident.resolutionNotes}</div>}
					</section>
					<section className="panel">
						<div className="panel-heading"><h2>Discussion</h2><span className="muted">{incident.comments.length} comments</span></div>
						{incident.comments.length === 0 ? <div className="empty-state">No comments yet</div> : <div className="comments-list">{incident.comments.map((item) => <article className="comment" key={item._id}><div className="comment-meta"><strong>{item.author?.name || 'Team member'}</strong><time>{new Date(item.createdAt).toLocaleString()}</time></div><p className="comment-body">{item.body}</p></article>)}</div>}
						<form className="comment-form" onSubmit={postComment}><label className="field"><span className="meta-label">Add a comment</span><textarea rows="3" maxLength="2000" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Share an update or ask a question" /></label><div className="form-actions"><Button type="submit" loading={working} disabled={!comment.trim()}>Post comment</Button></div></form>
					</section>
				</div>
				<aside className="detail-aside">
					{isAdmin && <section className="panel side-section"><h2>Assignment</h2><div className="field"><label htmlFor="assignee">Assigned engineer</label><select id="assignee" value={incident.assignedTo?._id || ''} onChange={changeAssignee} disabled={working}><option value="">Unassigned</option>{engineers.map((engineer) => <option key={engineer._id} value={engineer._id}>{engineer.name} ({engineer.email})</option>)}</select></div></section>}
					<section className="panel side-section"><h2>Update status</h2>{mayUpdateStatus ? <form className="form-stack" onSubmit={updateStatus}><div className="field"><label htmlFor="incident-status">Status</label><select id="incident-status" value={status} onChange={(event) => setStatus(event.target.value)}>{[incident.status, ...(transitions[incident.status] || [])].filter((value, index, list) => list.indexOf(value) === index).map((value) => <option key={value}>{value}</option>)}</select></div>{status === 'Resolved' && <div className="field"><label htmlFor="resolution-notes">Resolution notes</label><textarea id="resolution-notes" rows="4" maxLength="5000" value={resolutionNotes} onChange={(event) => setResolutionNotes(event.target.value)} required placeholder="Describe the resolution" /></div>}<Button type="submit" loading={working}>Save status</Button></form> : <p className="muted">Only the assigned engineer can update this incident’s status.</p>}</section>
				</aside>
			</div>
			<Modal open={editing} title="Edit incident" onClose={() => setEditing(false)} size="large"><IncidentForm key={incident.updatedAt} initialValues={incident} onSubmit={saveDetails} onCancel={() => setEditing(false)} submitLabel="Save changes" /></Modal>
			<Modal open={confirmDelete} title="Delete incident?" onClose={() => setConfirmDelete(false)}><p className="modal-copy">This permanently removes {incident.incidentId} and its comments.</p><div className="form-actions"><Button variant="secondary" onClick={() => setConfirmDelete(false)}>Cancel</Button><Button variant="danger" loading={working} onClick={removeIncident}>Delete incident</Button></div></Modal>
		</div>
	);
}
