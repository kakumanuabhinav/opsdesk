import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import Incident from '../models/Incident.js';
import User from '../models/User.js';
import { createIncidentSchema, listIncidentsSchema, statusUpdateSchema } from '../validators/incidentValidator.js';

process.env.JWT_SECRET ||= 'test-only-secret-that-is-at-least-32-characters';

test('incident routes require authentication', async () => {
	const list = await request(app).get('/api/incidents');
	assert.equal(list.status, 401);

	const create = await request(app).post('/api/incidents').send({});
	assert.equal(create.status, 401);

	const dashboard = await request(app).get('/api/dashboard/stats');
	assert.equal(dashboard.status, 401);
});

test('incident schemas enforce valid fields and resolution notes', () => {
	assert.throws(() => createIncidentSchema.parse({
		title: 'x', description: 'short', category: 'Unknown',
	}));
	assert.throws(() => statusUpdateSchema.parse({ status: 'Resolved' }));
	assert.equal(statusUpdateSchema.parse({ status: 'Resolved', resolutionNotes: 'Service restored' }).status, 'Resolved');
	assert.equal(listIncidentsSchema.parse({}).limit, 25);
	assert.equal(listIncidentsSchema.parse({ status: '', priority: '' }).status, undefined);
	assert.throws(() => listIncidentsSchema.parse({ limit: 500 }));
});

test('admin and engineer incident workflow is scoped and authorized', { skip: !process.env.TEST_MONGODB_URI }, async () => {
	await mongoose.connect(process.env.TEST_MONGODB_URI);
	const suffix = randomUUID();
	const adminEmail = `admin-${suffix}@example.test`;
	const creatorEmail = `creator-${suffix}@example.test`;
	const assignedEmail = `assigned-${suffix}@example.test`;
	let admin;
	let creator;
	let assigned;
	try {
		[admin, creator, assigned] = await Promise.all([
			User.create({ name: 'Test Admin', email: adminEmail, password: 'assessment-password-123', role: 'admin' }),
			User.create({ name: 'Creator Engineer', email: creatorEmail, password: 'assessment-password-123' }),
			User.create({ name: 'Assigned Engineer', email: assignedEmail, password: 'assessment-password-123' }),
		]);

		async function login(email) {
			const response = await request(app).post('/api/auth/login').send({ email, password: 'assessment-password-123' });
			assert.equal(response.status, 200);
			return response.headers['set-cookie'];
		}
		const adminCookie = await login(adminEmail);
		const creatorCookie = await login(creatorEmail);
		const assignedCookie = await login(assignedEmail);

		const created = await request(app)
			.post('/api/incidents')
			.set('Cookie', creatorCookie)
			.send({ title: 'API test incident', description: 'A controlled integration test issue', category: 'Application', priority: 'High' });
		assert.equal(created.status, 201);
		assert.match(created.body.data.incident.incidentId, /^OPS-\d{4,}$/);
		const incidentId = created.body.data.incident._id;

		const hidden = await request(app).get(`/api/incidents/${incidentId}`).set('Cookie', assignedCookie);
		assert.equal(hidden.status, 404);
		const forbiddenUpdate = await request(app)
			.patch(`/api/incidents/${incidentId}/status`)
			.set('Cookie', creatorCookie)
			.send({ status: 'In Progress' });
		assert.equal(forbiddenUpdate.status, 403);

		const assignedIncident = await request(app)
			.patch(`/api/incidents/${incidentId}/assign`)
			.set('Cookie', adminCookie)
			.send({ assignedTo: assigned._id.toString() });
		assert.equal(assignedIncident.status, 200);

		const illegalTransition = await request(app)
			.patch(`/api/incidents/${incidentId}/status`)
			.set('Cookie', assignedCookie)
			.send({ status: 'Resolved', resolutionNotes: 'Not yet worked' });
		assert.equal(illegalTransition.status, 400);

		const started = await request(app)
			.patch(`/api/incidents/${incidentId}/status`)
			.set('Cookie', assignedCookie)
			.send({ status: 'In Progress' });
		assert.equal(started.status, 200);

		const comment = await request(app)
			.post(`/api/incidents/${incidentId}/comments`)
			.set('Cookie', assignedCookie)
			.send({ body: 'Investigating the affected service.' });
		assert.equal(comment.status, 201);
		assert.equal(comment.body.data.incident.comments.length, 1);

		const resolved = await request(app)
			.patch(`/api/incidents/${incidentId}/status`)
			.set('Cookie', assignedCookie)
			.send({ status: 'Resolved', resolutionNotes: 'Restarted the affected service and verified recovery.' });
		assert.equal(resolved.status, 200);
		assert.equal(resolved.body.data.incident.status, 'Resolved');

		const engineerList = await request(app).get('/api/incidents').set('Cookie', assignedCookie);
		assert.equal(engineerList.body.data.pagination.total, 1);
		const adminList = await request(app).get('/api/incidents').set('Cookie', adminCookie);
		assert.equal(adminList.body.data.pagination.total, 1);

		const engineerDelete = await request(app).delete(`/api/incidents/${incidentId}`).set('Cookie', assignedCookie);
		assert.equal(engineerDelete.status, 403);
		const adminDelete = await request(app).delete(`/api/incidents/${incidentId}`).set('Cookie', adminCookie);
		assert.equal(adminDelete.status, 200);
	} finally {
		if (admin && creator && assigned) {
			await Incident.deleteMany({ createdBy: { $in: [admin._id, creator._id, assigned._id] } });
			await User.deleteMany({ _id: { $in: [admin._id, creator._id, assigned._id] } });
		}
		await mongoose.disconnect();
	}
});

after(async () => {
	if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});
