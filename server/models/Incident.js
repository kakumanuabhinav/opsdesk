import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
	author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
	body: { type: String, required: true, trim: true, maxlength: 2000 },
}, { timestamps: true });

const incidentSchema = new mongoose.Schema({
	incidentId: { type: String, required: true, unique: true, immutable: true },
	title: { type: String, required: true, trim: true, maxlength: 160 },
	description: { type: String, required: true, trim: true, maxlength: 10000 },
	category: { type: String, enum: ['Server', 'Database', 'Network', 'Application', 'Security', 'Other'], required: true },
	priority: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium', required: true },
	status: { type: String, enum: ['Open', 'In Progress', 'Resolved', 'Closed'], default: 'Open', required: true },
	createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
	assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
	comments: { type: [commentSchema], default: [] },
	resolutionNotes: { type: String, trim: true, maxlength: 5000, default: '' },
}, { timestamps: true });

const Incident = mongoose.models.Incident || mongoose.model('Incident', incidentSchema);
export default Incident;
