import { Router } from 'express';
import { creerLike, getFavorisUtilisateur, supprimerFavori } from '../controllers/likes.controller.js';
import { verifierToken } from '../middleware/auth.middleware.js';
const router = Router();

router.post('/', verifierToken, creerLike);

router.get('/:id_utilisateur', verifierToken, getFavorisUtilisateur);

router.delete('/:id_expediteur/:id_receveur', verifierToken, supprimerFavori);

export default router;