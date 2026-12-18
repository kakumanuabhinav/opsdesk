import Incident from '../models/Incident.js';
import User from '../models/User.js';
import { generateIncidentId } from '../utils/generateIncidentId.js';

const populatedIncident = (query) => query
	.populate('createdBy', 'name email')
	.populate('assignedTo', 'name email')
	.populate('comments.author', 'name email');

function httpError(statusCode, message) {
	const error = new Error(message);
	error.statusCode = statusCode;
	return error;
}

function accessibleFilter(user) {
	if (user.role === 'admin') return {};
	return { $or: [{ createdBy: user._id }, { assignedTo: user._id }] };
}

function escapeRegex(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findAccessibleIncident(id, user) {
	const incident = await populatedIncident(Incident.findById(id));
	if (!incident) throw httpError(404, 'Incident not found');
	if (user.role !== 'admin'
		&& !incident.createdBy._id.equals(user._id)
		&& !incident.assignedTo?._id.equals(user._id)) {
		throw httpError(404, 'Incident not found');
	}
	return incident;
}

export async function listIncidents(req, res) {
	const { search, status, priority, category, page, limit } = req.validated.query;
	const filter = { ...accessibleFilter(req.user) };
	if (status) filter.status = status;
	if (priority) filter.priority = priority;
	if (category) filter.category = category;
	if (search) {
		const literalSearch = escapeRegex(search);
		const textMatch = { $or: [
			{ title: { $regex: literalSearch, $options: 'i' } },
			{ description: { $regex: literalSearch, $options: 'i' } },
			{ incidentId: { $regex: literalSearch, $options: 'i' } },
		] };
		if (filter.$or) filter.$and = [{ $or: filter.$or }, textMatch];
		else Object.assign(filter, textMatch);
		delete filter.$or;
	}
	const [items, total] = await Promise.all([
		populatedIncident(Incident.find(filter))
			.sort({ updatedAt: -1 })
			.skip((page - 1) * limit)
			.limit(limit),
		Incident.countDocuments(filter),
	]);
	res.json({ success: true, data: { incidents: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
}

export async function getIncident(req, res) {
	const incident = await findAccessibleIncident(req.validated.params.id, req.user);
	res.json({ success: true, data: { incident } });
}

export async function createIncident(req, res) {
	const incident = await Incident.create({
		...req.validated.body,
		incidentId: await generateIncidentId(),
		createdBy: req.user._id,
	});
	const populated = await populatedIncident(Incident.findById(incident._id));
	res.status(201).json({ success: true, data: { incident: populated } });
}

export async function updateIncident(req, res) {
	const incident = await Incident.findByIdAndUpdate(
		req.validated.params.id,
		req.validated.body,
		{ new: true, runValidators: true },
	);
	if (!incident) throw httpError(404, 'Incident not found');
	const populated = await populatedIncident(Incident.findById(incident._id));
	res.json({ success: true, data: { incident: populated } });
}

const statusTransitions = {
	Open: ['In Progress', 'Closed'],
	'In Progress': ['Open', 'Resolved', 'Closed'],
	Resolved: ['In Progress', 'Closed'],
	Closed: [],
};

export async function updateIncidentStatus(req, res) {
	const { id } = req.validated.params;
	const { status, resolutionNotes } = req.validated.body;
	const incident = await Incident.findById(id);
	if (!incident) throw httpError(404, 'Incident not found');
	if (req.user.role !== 'admin' && !incident.assignedTo?.equals(req.user._id)) {
		throw httpError(403, 'Only the assigned engineer or an admin can change this status');
	}
	if (status !== incident.status && !statusTransitions[incident.status].includes(status)) {
		throw httpError(400, `Cannot move an incident from ${incident.status} to ${status}`);
	}
	incident.status = status;
	if (resolutionNotes !== undefined) incident.resolutionNotes = resolutionNotes;
	await incident.save();
	const populated = await populatedIncident(Incident.findById(incident._id));
	res.json({ success: true, data: { incident: populated } });
}

export async function assignIncident(req, res) {
	const { id } = req.validated.params;
	const { assignedTo } = req.validated.body;
	const incident = await Incident.findById(id);
	if (!incident) throw httpError(404, 'Incident not found');
	if (assignedTo) {
		const engineer = await User.findOne({ _id: assignedTo, role: 'engineer' });
		if (!engineer) throw httpError(400, 'Assignee must be an existing engineer');
	}
	incident.assignedTo = assignedTo;
	await incident.save();
	const populated = await populatedIncident(Incident.findById(incident._id));
	res.json({ success: true, data: { incident: populated } });
}

export async function addComment(req, res) {
	const incident = await findAccessibleIncident(req.validated.params.id, req.user);
	incident.comments.push({ author: req.user._id, body: req.validated.body.body });
	await incident.save();
	const populated = await populatedIncident(Incident.findById(incident._id));
	res.status(201).json({ success: true, data: { incident: populated } });
}

export async function deleteIncident(req, res) {
	const incident = await Incident.findByIdAndDelete(req.validated.params.id);
	if (!incident) throw httpError(404, 'Incident not found');
	res.json({ success: true, data: { message: 'Incident deleted' } });
}

export async function listEngineers(_req, res) {
	const engineers = await User.find({ role: 'engineer' }).select('name email').sort({ name: 1 });
	res.json({ success: true, data: { engineers } });
}
