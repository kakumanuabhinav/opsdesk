import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

function sessionCookieOptions() {
	return {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'lax',
		path: '/',
		maxAge: SESSION_DURATION_MS,
	};
}

function setSessionCookie(res, user) {
	const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
	res.cookie('opsdesk_token', token, sessionCookieOptions());
}

function publicUser(user) {
	return user.toJSON();
}

export async function register(req, res) {
	const { name, email, password } = req.body;
	if (await User.exists({ email })) {
		return res.status(409).json({
			success: false,
			error: { message: 'Email already registered' },
		});
	}
	const user = await User.create({ name, email, password, role: 'engineer' });
	setSessionCookie(res, user);
	res.status(201).json({ success: true, data: { user: publicUser(user) } });
}

export async function login(req, res) {
	const { email, password } = req.body;
	const user = await User.findOne({ email }).select('+password');
	if (!user || !(await user.comparePassword(password))) {
		return res.status(401).json({ success: false, error: { message: 'Invalid email or password' } });
	}

	setSessionCookie(res, user);
	return res.json({ success: true, data: { user: publicUser(user) } });
}

export function logout(_req, res) {
	const { maxAge: _maxAge, ...clearOptions } = sessionCookieOptions();
	res.clearCookie('opsdesk_token', clearOptions);
	res.json({ success: true, data: { message: 'Logged out' } });
}

export async function getCurrentUser(req, res) {
	res.json({ success: true, data: { user: publicUser(req.user) } });
}
