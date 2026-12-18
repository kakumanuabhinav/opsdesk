export function errorHandler(error, _req, res, next) {
	if (res.headersSent) return next(error);

	let status = error.statusCode || error.status || 500;
	let message = error.message || 'Internal server error';
	let details;

	if (error.name === 'ZodError') {
		status = 400;
		details = error.issues?.map((issue) => ({
			path: issue.path.join('.'),
			message: issue.message,
		}));
	} else if (error.name === 'ValidationError' || error.name === 'CastError') {
		status = 400;
	} else if (error.code === 11000) {
		status = 409;
		message = error.keyPattern?.email
			? 'Email already registered'
			: 'A record with that value already exists';
	}

	if (status < 400 || status > 599) status = 500;
	if (status === 500 && process.env.NODE_ENV === 'production') message = 'Internal server error';

	res.status(status).json({
		success: false,
		error: { message, ...(details ? { details } : {}) },
	});
}
