import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { listPublicItems, createItemReport } from '../controllers/itemController.js';

const router = Router();

router.get('/', listPublicItems);
router.post('/', requireAuth, createItemReport);

export default router;
