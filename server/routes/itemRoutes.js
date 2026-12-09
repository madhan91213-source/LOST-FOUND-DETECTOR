import { Router } from 'express';
import { investigateMatches, listPublicItems } from '../controllers/itemController.js';

const router = Router();

router.get('/', listPublicItems);
router.post('/investigate', investigateMatches);

export default router;
