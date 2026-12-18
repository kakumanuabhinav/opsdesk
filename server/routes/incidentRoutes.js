import express from 'express';
import { authorize } from '../middleware/roleMiddleware.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
	addComment,
	assignIncident,
	createIncident,
	deleteIncident,
	getIncident,
	listEngineers,
	listIncidents,
	updateIncident,
	updateIncidentStatus,
} from '../controllers/incidentController.js';
import {
	assignmentSchema,
	commentSchema,
	createIncidentSchema,
	incidentIdSchema,
	listIncidentsSchema,
	statusUpdateSchema,
	updateIncidentSchema,
} from '../validators/incidentValidator.js';

const router = express.Router();
router.use(authenticate);

router.get('/assignees', authorize('admin'), asyncHandler(listEngineers));
router.route('/')
	.get(validate(listIncidentsSchema, 'query'), asyncHandler(listIncidents))
	.post(validate(createIncidentSchema), asyncHandler(createIncident));
router.get('/:id', validate(incidentIdSchema, 'params'), asyncHandler(getIncident));
router.put('/:id', authorize('admin'), validate(incidentIdSchema, 'params'), validate(updateIncidentSchema), asyncHandler(updateIncident));
router.patch('/:id/status', validate(incidentIdSchema, 'params'), validate(statusUpdateSchema), asyncHandler(updateIncidentStatus));
router.patch('/:id/assign', authorize('admin'), validate(incidentIdSchema, 'params'), validate(assignmentSchema), asyncHandler(assignIncident));
router.post('/:id/comments', validate(incidentIdSchema, 'params'), validate(commentSchema), asyncHandler(addComment));
router.delete('/:id', authorize('admin'), validate(incidentIdSchema, 'params'), asyncHandler(deleteIncident));

export default router;
