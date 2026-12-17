import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import 'dotenv/config';

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    console.log("🚀 Début de la migration des mots de passe...");

    try {
        const [users] = await connection.query('SELECT id_utilisateur, mot_de_passe FROM utilisateurs');

        for (const user of users) {
            
            if (user.mot_de_passe.startsWith('$2b$')) {
                console.log(`Skipping user ${user.id_utilisateur} : déjà haché.`);
                continue;
            }

            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(user.mot_de_passe, saltRounds);

            await connection.query(
                'UPDATE utilisateurs SET mot_de_passe = ? WHERE id_utilisateur = ?',
                [hashedPassword, user.id_utilisateur]
            );

            console.log(`✅ Utilisateur ${user.id_utilisateur} mis à jour.`);
        }

        console.log("✨ Terminé ! Tous les mots de passe sont maintenant sécurisés.");
    } catch (error) {
        console.error("❌ Erreur :", error);
    } finally {
        await connection.end();
    }
}

migrate();