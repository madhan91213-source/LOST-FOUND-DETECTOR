import { Router } from 'express';
import {
  investigateMatches,
  listPublicItems,
  queryDetectiveAssistant,
} from '../controllers/itemController.js';

const router = Router();

router.get('/', listPublicItems);
router.post('/investigate', investigateMatches);
router.post('/assistant', queryDetectiveAssistant);

export default router;
