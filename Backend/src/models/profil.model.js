import pool from "../config/db.js";

export const ProfilModel = {

  getProfil: async (userId) => {
  const sql = `
    SELECT 
      u.id_utilisateur,
      u.nom,
      u.prenom,
      u.genre,
      u.date_naissance,
      u.adresse,
      u.taille,
      u.date_inscription,
      d.bio,
      d.mes_interets AS interets
    FROM utilisateurs u
    LEFT JOIN descriptions d ON u.id_utilisateur = d.id_utilisateur
    WHERE u.id_utilisateur = ?
  `;
  const [rows] = await pool.query(sql, [userId]);
  return rows[0] || null;
},


  getPhotos: async (userId) => {
    const sql = `
      SELECT id_photo, url_photo, est_principale
      FROM photos
      WHERE id_utilisateur = ?
      ORDER BY est_principale DESC
    `;
    const [rows] = await pool.query(sql, [userId]);
    return rows;
  },

 
  updateProfil: async (userId, data) => {
    const sql = `
      UPDATE descriptions
      SET bio = ?, mes_interets = ?
      WHERE id_utilisateur = ?
    `;
    const params = [data.bio, data.interets, userId];
    const [result] = await pool.query(sql, params);
    return result;
  },

 
  updatePhotoPrincipale: async (userId, photoId) => {
    await pool.query(
      "UPDATE photos SET est_principale = 0 WHERE id_utilisateur = ?",
      [userId]
    );

    const [result] = await pool.query(
      "UPDATE photos SET est_principale = 1 WHERE id_photo = ? AND id_utilisateur = ?",
      [photoId, userId]
    );

    return result;
  },

  
  addPhoto: async (userId, url) => {
    const sql = `
      INSERT INTO photos (id_utilisateur, url_photo, est_principale)
      VALUES (?, ?, 0)
    `;
    await pool.query(sql, [userId, url]);
  },

  
  deletePhoto: async (userId, photoId) => {
    const sql = `
      DELETE FROM photos
      WHERE id_photo = ? AND id_utilisateur = ?
    `;
    await pool.query(sql, [photoId, userId]);
  }
};