import { db } from '../config/mongo.js';
import pool from '../config/db.js';


export const creerLike = async (req, res) => {
    try {
        const { id_expediteur, id_receveur } = req.body;

        if (!id_expediteur || !id_receveur) {
            return res.status(400).json({
                message: "id_expediteur et id_receveur sont requis"
            });
        }

        const expediteurId = parseInt(id_expediteur, 10);
        const receveurId = parseInt(id_receveur, 10);

        const likesCollection = db.collection("likes");
        const notificationsCollection = db.collection("notifications");

        
        const likeExistant = await likesCollection.findOne({
            id_expediteur: expediteurId,
            id_receveur: receveurId
        });

        if (likeExistant) {
            return res.status(409).json({ message: "Déjà dans les favoris" });
        }

        
        const nouveauLike = {
            id_expediteur: expediteurId,
            id_receveur: receveurId,
            date_creation: new Date()
        };

        const result = await likesCollection.insertOne(nouveauLike);

        const [receveur] = await pool.execute(
            "SELECT prenom, nom FROM utilisateurs WHERE id_utilisateur = ?",
            [receveurId]
        );

        const prenomRec = receveur[0].prenom;
        const nomRec = receveur[0].nom;

        
        await notificationsCollection.insertOne({
            userId: Number(expediteurId),
            type: "fav",
            message: `Vous avez ajouté ${prenomRec} ${nomRec} à vos favoris`,
            createdAt: new Date(),
            metadata: {
                from: expediteurId,
                targetUserId: receveurId
            }
        });


        
        const matchMutuel = await likesCollection.findOne({
            id_expediteur: receveurId,
            id_receveur: expediteurId
        });

        if (matchMutuel) {
            return res.status(201).json({
                id_like: result.insertedId,
                message: "Favoris enregistré... ET C'EST UN MATCH ! 🎉",
                isMatch: true,
                favori: nouveauLike
            });
        }

        res.status(201).json({
            id_like: result.insertedId,
            message: "Favoris enregistré dans MongoDB !",
            isMatch: false,
            favori: nouveauLike
        });

    } catch (err) {
        console.error("Erreur MongoDB :", err);
        res.status(500).json({ error: "Erreur lors de l'enregistrement du favori." });
    }
};


export const getFavorisUtilisateur = async (req, res) => {
    try {
        const idUtilisateur = parseInt(req.params.id_utilisateur, 10);
        const likesCollection = db.collection("likes");

        const favorisMongo = await likesCollection
            .find({ id_expediteur: idUtilisateur })
            .sort({ date_creation: -1 })
            .toArray();

        if (favorisMongo.length === 0) {
            return res.json([]);
        }

        const idsReceveurs = favorisMongo.map(f => f.id_receveur);
        const placeholders = idsReceveurs.map(() => "?").join(",");

        const [profils] = await pool.execute(
            `
            SELECT 
                u.id_utilisateur,
                u.prenom,
                u.nom,
                u.genre,
                u.date_naissance,
                u.adresse,
                u.code_postal,
                u.taille,
                u.email,
                MAX(d.bio) AS bio,
                MAX(d.mes_interets) AS mes_interets
            FROM utilisateurs u
            LEFT JOIN descriptions d ON u.id_utilisateur = d.id_utilisateur
            WHERE u.id_utilisateur IN (${placeholders})
            GROUP BY 
                u.id_utilisateur,
                u.prenom,
                u.nom,
                u.genre,
                u.date_naissance,
                u.adresse,
                u.code_postal,
                u.taille,
                u.email
            `,
            idsReceveurs
        );

        const resultat = favorisMongo
            .map(favori => {
                const profil = profils.find(
                    p => Number(p.id_utilisateur) === favori.id_receveur
                );

                if (!profil) return null;

                return {
                    ...profil,
                    id_favori: favori._id.toString(),
                    date_ajout_favori: favori.date_creation
                };
            })
            .filter(Boolean);

        res.json(resultat);

    } catch (err) {
        console.error("Erreur lecture favoris MongoDB :", err);
        res.status(500).json({ error: err.message });
    }
};


export const supprimerFavori = async (req, res) => {
    try {
        const id_expediteur = parseInt(req.params.id_expediteur, 10);
        const id_receveur = parseInt(req.params.id_receveur, 10);
        const likesCollection = db.collection("likes");

        const result = await likesCollection.deleteOne({
            id_expediteur,
            id_receveur
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "Favori introuvable"
            });
        }

        res.json({
            message: "Favori supprimé"
        });

    } catch (err) {
        console.error("Erreur suppression favori MongoDB :", err);
        res.status(500).json({ error: err.message });
    }
};
