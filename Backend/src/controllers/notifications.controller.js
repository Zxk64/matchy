import { db } from "../config/mongo.js";

export const getNotificationsUtilisateur = async (req, res) => {
    try {
        const idUtilisateur = Number(req.query.userId || req.query.id_utilisateur);

        if (isNaN(idUtilisateur)) {
            return res.status(400).json({ error: "id_utilisateur requis" });
        }

        const notifications = await db
            .collection("notifications")
            .find({ userId: idUtilisateur })
            .sort({ createdAt: -1 })
            .toArray();

        res.json(notifications);

    } catch (err) {
        console.error("Erreur GET notifications :", err);
        res.status(500).json({ error: "Erreur serveur" });
    }
};
