import Incident from '../models/Incident.js';

function incidentScope(user) {
	if (user.role === 'admin') return {};
	return { $or: [{ createdBy: user._id }, { assignedTo: user._id }] };
}

export async function getDashboardStats(req, res) {
	const [result] = await Incident.aggregate([
		{ $match: incidentScope(req.user) },
		{ $facet: {
			totals: [{ $group: {
				_id: null,
				total: { $sum: 1 },
				open: { $sum: { $cond: [{ $eq: ['$status', 'Open'] }, 1, 0] } },
				inProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
				resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
				critical: { $sum: { $cond: [{ $eq: ['$priority', 'Critical'] }, 1, 0] } },
			} }],
			byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
			byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
		} },
	]);
	const totals = result.totals[0] || { total: 0, open: 0, inProgress: 0, resolved: 0, critical: 0 };
	res.json({
		success: true,
		data: {
			stats: {
				total: totals.total,
				open: totals.open,
				inProgress: totals.inProgress,
				resolved: totals.resolved,
				critical: totals.critical,
			},
			byPriority: result.byPriority.map(({ _id, count }) => ({ name: _id, count })),
			byStatus: result.byStatus.map(({ _id, count }) => ({ name: _id, count })),
		},
	});
}

export async function getRecentIncidents(req, res) {
	const limit = req.validated.query.limit;
	const incidents = await Incident.find(incidentScope(req.user))
		.populate('createdBy', 'name email')
		.populate('assignedTo', 'name email')
		.sort({ createdAt: -1 })
		.limit(limit);
	res.json({ success: true, data: { incidents } });
}
