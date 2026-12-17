import { Router } from 'express';
import { creerMatch } from '../controllers/matchs.controller.js';

const router = Router();
router.post('/', creerMatch);
export default router;