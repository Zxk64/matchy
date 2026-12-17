import pool from './src/config/db.js';

async function reparerDonnees() {
    try {
        console.log("--- RÉPARATION DES ACCENTS ---");
        await pool.query("SET NAMES utf8mb4");

        const updates = [
            { id: 1, bio: "J'aime la randonnée et le café.", interets: "Plein air,Café,Lecture,Voyage" },
            { id: 2, bio: "Fan de hockey et de BBQ.", interets: "Hockey,Cuisine,Gaming,Musique" },
            { id: 3, bio: "Artiste passionnée par les musées.", interets: "Peinture,Musées,Yoga,Cinéma" },
            { id: 4, bio: "Développeur le jour, gamer la nuit.", interets: "Code,Gaming,Séries,Pizza" }
        ];

        for (const data of updates) {
            await pool.query(
                'UPDATE descriptions SET bio = ?, mes_interets = ? WHERE id_utilisateur = ?',
                [data.bio, data.interets, data.id]
            );
            console.log(` Utilisateur ${data.id} réparé.`);
        }

        console.log("--- VÉRIFICATION FINALE ---");
        const [rows] = await pool.query('SELECT * FROM descriptions');
        rows.forEach(row => console.log(`ID ${row.id_utilisateur}: ${row.bio}`));

    } catch (err) {
        console.error("Erreur :", err.message);
    } finally {
        process.exit();
    }
}

reparerDonnees();