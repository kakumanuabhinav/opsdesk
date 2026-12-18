import mongoose from 'mongoose';

const sequenceSchema = new mongoose.Schema({
	_id: { type: String, required: true },
	sequence: { type: Number, required: true, default: 0 },
}, { versionKey: false });

const Sequence = mongoose.models.OpsDeskSequence || mongoose.model('OpsDeskSequence', sequenceSchema);

export async function generateIncidentId() {
	let counter;
	try {
		counter = await Sequence.findOneAndUpdate(
			{ _id: 'incident' },
			{ $inc: { sequence: 1 } },
			{ upsert: true, new: true, setDefaultsOnInsert: true },
		);
	} catch (error) {
		if (error.code !== 11000) throw error;
		counter = await Sequence.findOneAndUpdate(
			{ _id: 'incident' },
			{ $inc: { sequence: 1 } },
			{ new: true },
		);
	}
	return `OPS-${String(counter.sequence).padStart(4, '0')}`;
}
