export function validate(schema, source = 'body') {
	return (req, _res, next) => {
		const input = source === 'body' ? req.body : req[source];
		const result = schema.safeParse(input);
		if (!result.success) {
			const error = new Error('Request validation failed');
			error.name = 'ZodError';
			error.issues = result.error.issues;
			return next(error);
		}
		req.validated ??= {};
		req.validated[source] = result.data;
		if (source === 'body') req.body = result.data;
		return next();
	};
}
