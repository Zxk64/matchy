import pool from './src/config/db.js';

async function test() {
  try {
    console.log("Tentative de connexion à MySQL (Docker)...");
    
    const rows = await pool.query("SELECT * FROM utilisateurs");
    
    console.log(" Connexion réussie !");
    console.log("Données trouvées :", rows[0]);
    
  } catch (err) {
    console.error(" Erreur :", err.message);
  } finally {
    process.exit();
  }
}

test();