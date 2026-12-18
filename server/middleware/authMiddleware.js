import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function unauthorized(res) {
	return res.status(401).json({ success: false, error: { message: 'Authentication required' } });
}

export async function authenticate(req, res, next) {
	const authorization = req.get('authorization');
	const bearerToken = authorization?.startsWith('Bearer ')
		? authorization.slice(7)
		: null;
	const token = req.cookies?.opsdesk_token || bearerToken;
	if (!token || !process.env.JWT_SECRET) return unauthorized(res);

	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET);
		const user = await User.findById(payload.sub);
		if (!user) return unauthorized(res);
		req.user = user;
		return next();
	} catch (error) {
		if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
			return unauthorized(res);
		}
		return next(error);
	}
}
