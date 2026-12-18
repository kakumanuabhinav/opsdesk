import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';

process.env.JWT_SECRET ||= 'test-only-secret-that-is-at-least-32-characters';

test('health endpoint reports the actual MongoDB connection state', async () => {
	const response = await request(app).get('/api/health');
	const connected = mongoose.connection.readyState === 1;
	assert.equal(response.status, connected ? 200 : 503);
	assert.equal(response.body.success, connected);
	assert.equal(response.body.database, connected ? 'connected' : 'disconnected');
	assert.equal(response.body.message, 'OpsDesk API is running');
});

test('CORS accepts configured frontend origins and answers credentialed preflight', async () => {
	const origins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((origin) => origin.trim());
	for (const origin of origins) {
		const response = await request(app)
			.options('/api/auth/register')
			.set('Origin', origin)
			.set('Access-Control-Request-Method', 'POST')
			.set('Access-Control-Request-Headers', 'content-type,authorization');
		assert.equal(response.status, 204);
		assert.equal(response.headers['access-control-allow-origin'], origin);
		assert.equal(response.headers['access-control-allow-credentials'], 'true');
		assert.match(response.headers['access-control-allow-methods'], /POST/);
		assert.match(response.headers['access-control-allow-headers'].toLowerCase(), /content-type/);
		assert.match(response.headers['access-control-allow-headers'].toLowerCase(), /authorization/);
	}

	const rejected = await request(app)
		.options('/api/auth/register')
		.set('Origin', 'https://unconfigured.example')
		.set('Access-Control-Request-Method', 'POST');
	assert.equal(rejected.status, 403);
	assert.equal(rejected.headers['access-control-allow-origin'], undefined);
});

test('auth routes validate requests and protect the current-user endpoint', async (t) => {
	const invalidRegistration = await request(app)
		.post('/api/auth/register')
		.send({ name: 'A', email: 'not-an-email', password: 'short', role: 'admin' });
	assert.equal(invalidRegistration.status, 400);
	assert.equal(invalidRegistration.body.success, false);
	assert.ok(invalidRegistration.body.error.details.some((detail) => detail.path === 'email'));
	assert.ok(invalidRegistration.body.error.details.some((detail) => detail.path === 'password'));

	const invalidLogin = await request(app)
		.post('/api/auth/login')
		.send({ email: 'invalid', password: '' });
	assert.equal(invalidLogin.status, 400);

	const unauthenticated = await request(app).get('/api/auth/me');
	assert.equal(unauthenticated.status, 401);

	const loggedOut = await request(app).post('/api/auth/logout');
	assert.equal(loggedOut.status, 200);
	assert.equal(loggedOut.body.success, true);

	const mongoUri = process.env.TEST_MONGODB_URI;
	if (!mongoUri) {
		t.diagnostic('Set TEST_MONGODB_URI to run the registration persistence integration check.');
		return;
	}

	await mongoose.connect(mongoUri);
	const email = `auth-test-${Date.now()}@example.test`;
	try {
		const registered = await request(app)
			.post('/api/auth/register')
			.send({ name: 'Test Engineer', email, password: 'assessment-password-123' });
		assert.equal(registered.status, 201);
		assert.equal(registered.body.data.user.role, 'engineer');
		assert.equal('password' in registered.body.data.user, false);
		assert.ok(registered.headers['set-cookie']?.some((cookie) => cookie.startsWith('opsdesk_token=')));

		const duplicate = await request(app)
			.post('/api/auth/register')
			.send({ name: 'Test Engineer', email, password: 'assessment-password-123' });
		assert.equal(duplicate.status, 409);
		assert.equal(duplicate.body.error.message, 'Email already registered');

		const storedUser = await User.findOne({ email }).select('+password');
		assert.ok(storedUser);
		assert.notEqual(storedUser.password, 'assessment-password-123');
		assert.equal(await storedUser.comparePassword('assessment-password-123'), true);

		const currentUser = await request(app)
			.get('/api/auth/me')
			.set('Cookie', registered.headers['set-cookie']);
		assert.equal(currentUser.status, 200);
		assert.equal(currentUser.body.data.user.email, email);
	} finally {
		await User.deleteOne({ email });
		await mongoose.disconnect();
	}
});

after(async () => {
	if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});
