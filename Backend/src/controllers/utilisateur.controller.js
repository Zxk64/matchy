import fs from 'fs';
import path from 'path';
import pool from '../config/db.js';
import { notifications as mongoNotifications } from '../config/mongo.js';
import { ProfilModel } from "../models/profil.model.js";
import { ObjectId } from "mongodb";
import bcrypt from 'bcrypt'; 
import jwt from "jsonwebtoken";

export const getAllUtilisateurs = async (req, res) => {
    try {
        const [rows] = await pool.query(`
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
                MAX(d.mes_interets) AS mes_interets,
                (SELECT url_photo FROM photos WHERE id_utilisateur = u.id_utilisateur AND est_principale = 1 LIMIT 1) AS photo_principale,
                (SELECT url_photo FROM photos WHERE id_utilisateur = u.id_utilisateur LIMIT 1) AS photo_fallback
            FROM utilisateurs u
            LEFT JOIN descriptions d ON u.id_utilisateur = d.id_utilisateur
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
        `);
        
        const formattedRows = rows.map(row => ({
            ...row,
            photoUrl: row.photo_principale || row.photo_fallback || null
        }));

        res.json(formattedRows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const connexionUtilisateur = async (req, res) => {
    try {
        console.log("--- TENTATIVE DE CONNEXION ---");
        const { email, mot_de_passe } = req.body;

        const sql = "SELECT * FROM utilisateurs WHERE email = ?";
        const [rows] = await pool.execute(sql, [email]);

        if (rows.length === 0) {
            console.log("Erreur : Aucun utilisateur trouvé avec cet email.");
            return res.status(401).json({ message: "Les identifiants sont incorrects" });
        }

        const utilisateur = rows[0];

        
        const motDePasseValide = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);
        
        if (!motDePasseValide) {
            return res.status(401).json({ message: "Le mot de passe est incorrect" });
        }

        
        const token = jwt.sign(
            {
                id_utilisateur: utilisateur.id_utilisateur,
                email: utilisateur.email
            },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        
        delete utilisateur.mot_de_passe;

        console.log("Succès ! Connexion autorisée.");
        res.status(200).json({
            message: "Connexion réussie",
            token,
            utilisateur
        });

    } catch (err) {
        console.error("Erreur serveur attrapée :", err);
        res.status(500).json({ error: "Erreur serveur" });
    }
};

export const inscrireUtilisateur = async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const { email, mot_de_passe, nom, prenom, genre, date_naissance, adresse, code_postal, taille, interets } = req.body;
        console.log("Données reçues pour inscription :", req.body);

      
        const saltRounds = 10;
        const motDePasseHashe = await bcrypt.hash(mot_de_passe, saltRounds);

        await connection.beginTransaction();

        const sqlUtilisateur = `
            INSERT INTO utilisateurs (email, mot_de_passe, nom, prenom, genre, date_naissance, adresse, code_postal, taille) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const [resultUtilisateur] = await connection.execute(sqlUtilisateur, [
            email, motDePasseHashe, nom, prenom, genre, date_naissance, adresse, code_postal, taille
        ]);

        const idNouvelUtilisateur = resultUtilisateur.insertId;

        const sqlDescription = `
            INSERT INTO descriptions (id_utilisateur, mes_interets) 
            VALUES (?, ?)
        `;

        await connection.execute(sqlDescription, [
            idNouvelUtilisateur,
            interets
        ]);

        await connection.commit();

        res.status(201).json({
            id_utilisateur: idNouvelUtilisateur,
            message: "Utilisateur et description créés avec succès !"
        });

    } catch (err) {
        await connection.rollback();
        console.error("Erreur détaillée :", err.message);
        res.status(500).json({ error: err.message });
    } finally {
        connection.release();
    }
};

export const genererUtilisateursRandom = async (req, res) => {
    let connection;

    try {
        const nombre = req.body.nombre || 10;

        const response = await fetch(
            `https://randomuser.me/api/?results=${nombre}&nat=ca&seed=matchy`
        );

        if (!response.ok) {
            return res.status(500).json({
                message: "Erreur avec Random User API"
            });
        }

        const data = await response.json();

        const groupesInterets = [
            "Gaming,Musique,Voyage",
            "Yoga,Cuisine,Lecture",
            "Sport,Cinéma,Photo",
            "Hockey,Cafe,Séries",
            "Code,Peinture,Musées",
            "Plein air,Danse,Pizza"
        ];

        connection = await pool.getConnection();
        await connection.beginTransaction();

        let ajoutes = 0;
        let ignores = 0;
        const utilisateursAjoutes = [];

        
        const motDePasseParDefautHashe = await bcrypt.hash("random123", 10);

        for (let i = 0; i < data.results.length; i++) {
            const u = data.results[i];
            const email = u.email;

            const [existant] = await connection.execute(
                "SELECT id_utilisateur FROM utilisateurs WHERE email = ?",
                [email]
            );

            if (existant.length > 0) {
                ignores++;
                continue;
            }

            const prenom = u.name.first;
            const nom = u.name.last;
            const genre = u.gender === "male" ? "Homme" : "Femme";
            const date_naissance = u.dob.date.split("T")[0];
            const adresse = `${u.location.city}, ${u.location.state}`;
            const code_postal = String(u.location.postcode);
            const taille = 160 + (i % 31);

            const bio = `Salut, je m'appelle ${prenom}. J'aime rencontrer de nouvelles personnes et découvrir de nouvelles activités.`;
            const interets = groupesInterets[i % groupesInterets.length];

            const sqlUtilisateur = `
                INSERT INTO utilisateurs 
                (email, mot_de_passe, nom, prenom, genre, date_naissance, adresse, code_postal, taille)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const [resultUtilisateur] = await connection.execute(sqlUtilisateur, [
                email,
                motDePasseParDefautHashe,
                nom,
                prenom,
                genre,
                date_naissance,
                adresse,
                code_postal,
                taille
            ]);

            const idNouvelUtilisateur = resultUtilisateur.insertId;

            const sqlDescription = `
                INSERT INTO descriptions 
                (id_utilisateur, bio, mes_interets)
                VALUES (?, ?, ?)
            `;

            await connection.execute(sqlDescription, [
                idNouvelUtilisateur,
                bio,
                interets
            ]);

            utilisateursAjoutes.push({
                id_utilisateur: idNouvelUtilisateur,
                prenom,
                nom,
                email
            });

            ajoutes++;
        }

        await connection.commit();

        res.status(201).json({
            message: "Utilisateurs Random User ajoutés à la base de données",
            ajoutes,
            ignores,
            utilisateurs: utilisateursAjoutes
        });

    } catch (err) {
        if (connection) {
            await connection.rollback();
        }
        console.error("Erreur génération random users :", err);
        res.status(500).json({ error: err.message });
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

export const getUtilisateurConnecte = async (req, res) => {
  try {
    const id = req.utilisateur.id_utilisateur;

    const [rows] = await pool.execute(`
      SELECT 
        u.id_utilisateur, u.prenom, u.nom, u.email, u.genre, 
        u.date_naissance, u.adresse, u.code_postal, u.taille,
        (SELECT url_photo FROM photos 
         WHERE id_utilisateur = u.id_utilisateur AND est_principale = 1 LIMIT 1) AS photo_principale,
        (SELECT url_photo FROM photos 
         WHERE id_utilisateur = u.id_utilisateur LIMIT 1) AS photo_fallback
      FROM utilisateurs u
      WHERE u.id_utilisateur = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    const user = rows[0];
    user.photoUrl = user.photo_principale || user.photo_fallback || null;

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

export const getNotifications = async (req, res) => {
    try {
       
        const id = Number(req.query.userId || req.query.id_utilisateur);

        if (isNaN(id)) {
            return res.status(400).json({ error: "id_utilisateur requis" });
        }

        const list = await mongoNotifications
            .find({ userId: id })
            .sort({ createdAt: -1 })
            .limit(20)
            .toArray();

        res.json(list);

    } catch (err) {
        console.error("Erreur MongoDB :", err);
        res.status(500).json({ error: err.message });
    }
};

export const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ error: "id de notification requis" });
        }

        const result = await mongoNotifications.deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: "Notification introuvable" });
        }

        res.status(200).json({ message: "Notification supprimée avec succès" });
    } catch (err) {
        console.error("Erreur lors de la suppression :", err);
        res.status(500).json({ error: err.message });
    }
};

export const getProfil = async (req, res) => {
    try {
        const userId = req.params.id;
        const profil = await ProfilModel.getProfil(userId);
        if (!profil) return res.status(404).json({ message: "Profil introuvable" });

        const photos = await ProfilModel.getPhotos(userId);
        res.json({ ...profil, photos: photos || [] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateProfil = async (req, res) => {
    try {
        const userId = req.params.id;
        const { bio, interets } = req.body;
        await ProfilModel.updateProfil(userId, { bio, interets });
        res.json({ message: "Profil mis à jour" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const uploadPhoto = async (req, res) => {
    try {
        const userId = req.params.id;
        if (!req.file) return res.status(400).json({ error: "Fichier manquant" });

        const url_photo = `http://localhost:4000/photos/${req.file.filename}`;

        await ProfilModel.addPhoto(userId, url_photo);
        res.status(201).json({ url_photo });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deletePhoto = async (req, res) => {
    try {
        const { id, photoId } = req.params;
        
        const [photo] = await pool.query("SELECT url_photo FROM photos WHERE id_photo = ?", [photoId]);
        
        if (photo.length > 0) {
            const fileName = photo[0].url_photo.split('/').pop();
            const filePath = path.join(process.cwd(), 'public/photos', fileName);

            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        await ProfilModel.deletePhoto(id, photoId);
        res.json({ message: "Photo supprimée" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};