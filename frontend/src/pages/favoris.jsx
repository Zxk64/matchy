import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/footer";
import "../style/favoris.css";

const calculerAge = (dateNaissance) => {
  if (!dateNaissance) return "?";
  const aujourdhui = new Date();
  const naissance = new Date(dateNaissance);
  let age = aujourdhui.getFullYear() - naissance.getFullYear();
  if (aujourdhui.getMonth() < naissance.getMonth() || (aujourdhui.getMonth() === naissance.getMonth() && aujourdhui.getDate() < naissance.getDate())) {
    age--;
  }
  return age;
};

const PhotoVide = ({ taille }) => (
  <div className="fav-avatar-placeholder" style={{ width: taille, height: taille }}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  </div>
);

function Favoris() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [favoris, setFavoris] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const chargerFavoris = async () => {
    try {
      if (!user) {
        setErreur("Tu dois être connecté.");
        setChargement(false);
        return;
      }

     
      const token = localStorage.getItem('token');

      const response = await axios.get(
        `http://localhost:4000/likes/${user.id_utilisateur}`,
        {
          headers: { Authorization: `Bearer ${token}` } 
        }
      );

      setFavoris(response.data);
    } catch (err) {
      console.error(err);
      setErreur("Impossible de charger tes favoris.");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerFavoris();
  }, [user]);

  const retirerFavori = async (idReceveur) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:4000/likes/${user.id_utilisateur}/${idReceveur}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setFavoris(prev => prev.filter(f => Number(f.id_utilisateur) !== Number(idReceveur)));
    } catch (err) {
      console.error(err);
      alert("Impossible de retirer ce favori.");
    }
  };

  return (
    <div className="fav-page">
      <header className="fav-header">
        <div>
          <h1>❤️ Mes favoris</h1>
          <p>Voici les profils que tu as ajoutés à tes favoris.</p>
        </div>
        <button className="fav-retour" onClick={() => navigate("/pagePrincipale")}>
          Retour à Découvrir
        </button>
      </header>

      <main className="fav-main">
        {chargement && <div className="fav-message">Chargement...</div>}
        {erreur && <div className="fav-erreur">{erreur}</div>}

        {!chargement && !erreur && favoris.length === 0 && (
          <div className="fav-vide">
            <h2>Aucun favori pour l’instant</h2>
            <button onClick={() => navigate("/pagePrincipale")}>Découvrir des profils</button>
          </div>
        )}

        {!chargement && !erreur && favoris.length > 0 && (
          <div className="fav-grid">
            {favoris.map((personne) => (
              <article key={personne.id_utilisateur} className="fav-card">
                <div className="fav-card-top">
                  <PhotoVide taille={80} />
                  <div>
                    <h2>{personne.prenom} {personne.nom}, {calculerAge(personne.date_naissance)}</h2>
                    <p>{personne.adresse}</p>
                  </div>
                </div>
                <div className="fav-info">
                  <p><strong>Email :</strong> {personne.email}</p>
                </div>
                <div className="fav-bio">
                  <p>{personne.bio || "Pas de bio."}</p>
                </div>
                <button className="fav-supprimer" onClick={() => retirerFavori(personne.id_utilisateur)}>
                  Retirer
                </button>
              </article>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default Favoris;