import { z } from 'zod';

const categories = ['Server', 'Database', 'Network', 'Application', 'Security', 'Other'];
const priorities = ['Critical', 'High', 'Medium', 'Low'];
const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'A valid record ID is required');
const optionalFilter = (schema) => z.preprocess((value) => value === '' ? undefined : value, schema.optional());

export const createIncidentSchema = z.object({
	title: z.string().trim().min(3).max(160),
	description: z.string().trim().min(5).max(10000),
	category: z.enum(categories),
	priority: z.enum(priorities).default('Medium'),
}).strict();

export const updateIncidentSchema = z.object({
	title: z.string().trim().min(3).max(160).optional(),
	description: z.string().trim().min(5).max(10000).optional(),
	category: z.enum(categories).optional(),
	priority: z.enum(priorities).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required');

export const listIncidentsSchema = z.object({
	search: optionalFilter(z.string().trim().max(120)),
	status: optionalFilter(z.enum(statuses)),
	priority: optionalFilter(z.enum(priorities)),
	category: optionalFilter(z.enum(categories)),
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(25),
}).strict();

export const incidentIdSchema = z.object({ id: objectId }).strict();

export const statusUpdateSchema = z.object({
	status: z.enum(statuses),
	resolutionNotes: z.string().trim().max(5000).optional(),
}).strict().refine(
	(value) => value.status !== 'Resolved' || Boolean(value.resolutionNotes?.trim()),
	{ message: 'Resolution notes are required when resolving an incident', path: ['resolutionNotes'] },
);

export const assignmentSchema = z.object({ assignedTo: objectId.nullable() }).strict();

export const commentSchema = z.object({
	body: z.string().trim().min(1).max(2000),
}).strict();

export const recentQuerySchema = z.object({
	limit: z.coerce.number().int().min(1).max(20).default(8),
}).strict();
