import { Router } from 'express';
import { 
    getAllUtilisateurs, 
    connexionUtilisateur, 
    inscrireUtilisateur, 
    getNotifications, 
    deleteNotification,
    getProfil, 
    updateProfil,
    getUtilisateurConnecte,
    genererUtilisateursRandom,
    uploadPhoto 
} from '../controllers/utilisateur.controller.js';

import { verifierToken } from '../middleware/auth.middleware.js';
import { upload } from '../config/upload.js';

const router = Router(); 

router.get('/', getAllUtilisateurs);
router.post('/', inscrireUtilisateur);
router.post('/connexion', connexionUtilisateur);
router.post('/generer-random', genererUtilisateursRandom);
router.get('/notifications', getNotifications); 
router.delete("/notifications/:id", deleteNotification);
router.get('/session/moi', verifierToken, getUtilisateurConnecte);
router.get("/:id", getProfil);
router.put("/:id", updateProfil);
router.post('/:id/photos', upload.single('image'), uploadPhoto);

export default router;