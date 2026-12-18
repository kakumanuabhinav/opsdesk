import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const [{ default: app }, { default: connectDB }] = await Promise.all([
	import('./app.js'),
	import('./config/db.js'),
]);

async function startServer() {
	const missingConfiguration = [];
	if (!process.env.MONGODB_URI && !process.env.MONGO_URI) missingConfiguration.push('MONGODB_URI');
	if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) missingConfiguration.push('JWT_SECRET (at least 32 characters)');
	if (missingConfiguration.length > 0) {
		throw new Error(`Missing or invalid server configuration: ${missingConfiguration.join(', ')}. Configure server/.env.`);
	}

	await connectDB();
	const port = process.env.PORT || 5000;
	app.listen(port, () => console.log(`OpsDesk API listening on port ${port}`));
}

startServer().catch((error) => {
	console.error(`OpsDesk API failed to start: ${error.message}`);
	process.exitCode = 1;
});
