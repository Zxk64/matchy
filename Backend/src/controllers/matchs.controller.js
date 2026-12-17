import pool from '../config/db.js';
import { notifications as mongoNotifications } from "../config/mongo.js";

export const creerMatch = async (req, res) => {
    try {
        const { id_expediteur, id_receveur } = req.body;

       
        const [expediteur] = await pool.execute(
            "SELECT prenom, nom FROM utilisateurs WHERE id_utilisateur = ?",
            [id_expediteur]
        );

        const [receveur] = await pool.execute(
            "SELECT prenom, nom FROM utilisateurs WHERE id_utilisateur = ?",
            [id_receveur]
        );

        if (expediteur.length === 0 || receveur.length === 0) {
            return res.status(404).json({ message: "Un des utilisateurs est introuvable." });
        }

        const prenomExp = expediteur[0].prenom;
        const nomExp = expediteur[0].nom;

        const prenomRec = receveur[0].prenom;
        const nomRec = receveur[0].nom;

       
        const [verificationMutuelle] = await pool.execute(
            "SELECT * FROM matchs WHERE id_utilisateur1 = ? AND id_utilisateur2 = ?",
            [id_receveur, id_expediteur]
        );

        
        const sql = `INSERT INTO matchs (id_utilisateur1, id_utilisateur2) VALUES (?, ?)`;
        const [result] = await pool.execute(sql, [id_expediteur, id_receveur]);

       
        if (verificationMutuelle.length > 0) {
         

            
            await mongoNotifications.insertOne({
                userId: Number(id_expediteur),   
                type: "match",
                message: `C'est un Match ! Vous avez matché avec ${prenomRec} ${nomRec} 🎉`,
                createdAt: new Date(),
                isRead: false,
                metadata: { targetUserId: id_receveur }
            });

           
            await mongoNotifications.insertOne({
                userId: Number(id_receveur),     
                type: "match",
                message: `C'est un Match ! Vous avez matché avec ${prenomExp} ${nomExp} 🎉`,
                createdAt: new Date(),
                isRead: false,
                metadata: { targetUserId: id_expediteur }
            });

            return res.status(201).json({ 
                id_match: result.insertId, 
                isMatch: true,
                message: "Match mutuel enregistré !" 
            });

        } else {


         
            await mongoNotifications.insertOne({
                userId: Number(id_expediteur),   
                type: "like",
                message: `Tu as aimé ${prenomRec} ${nomRec}`,
                createdAt: new Date(),
                isRead: false,
                metadata: { targetUserId: id_receveur }
            });

          
            await mongoNotifications.insertOne({
                userId: Number(id_receveur),    
                type: "like",
                message: `${prenomExp} ${nomExp} veut matcher avec toi 👀`,
                createdAt: new Date(),
                isRead: false,
                metadata: { from: id_expediteur }
            });

            return res.status(201).json({ 
                id_match: result.insertId, 
                isMatch: false,
                message: "Like enregistré !" 
            });
        }

    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "Déjà matché" });
        }
        console.error("Erreur création match :", err);
        res.status(500).json({ error: err.message });
    }
};
