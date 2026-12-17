import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ProfilAPI } from "../api/api";
import Header from "../components/header";
import Footer from "../components/footer";
import "../style/profil.css";

const calculerAge = (dateNaissance) => {
  if (!dateNaissance) return "?";
  const naissance = new Date(dateNaissance);
  const aujourdHui = new Date();
  let age = aujourdHui.getFullYear() - naissance.getFullYear();
  const mois = aujourdHui.getMonth() - naissance.getMonth();
  if (mois < 0 || (mois === 0 && aujourdHui.getDate() < naissance.getDate())) age--;
  return age;
};

const formatDate = (dateISO) => {
  if (!dateISO) return "N/A";
  return new Date(dateISO).toLocaleDateString("fr-CA", {
    year: "numeric", month: "long", day: "numeric"
  });
};

export default function Profil() {
  const { user } = useAuth();
  const [profil, setProfil] = useState(null);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const listeInterets = [
    "Cafe", "Lecture", "Voyage", "Natation", "Cuisine", "Musique", "Peinture", 
    "Musees", "Yoga", "Cinema", "Code", "Gaming", "Series", "Dessin", 
    "Football", "Basket", "Escalade", "Picnic", "Histoire", "Photographie", 
    "Plein air", "Hockey", "Pizza"
  ];

  useEffect(() => {
    const load = async () => {
      if (!user || !user.id_utilisateur) return;
      try {
        const data = await ProfilAPI.get(user.id_utilisateur);
        setProfil(data);
        const rawInterets = data.interets || data.mes_interets || "";
        setFormData({
          bio: data.bio || "",
          interets: rawInterets ? rawInterets.split(",") : []
        });
      } catch (err) {
        console.error("Erreur chargement profil :", err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const toggleInteret = (interet) => {
    let nouveaux = [...formData.interets];
    if (nouveaux.includes(interet)) {
      nouveaux = nouveaux.filter((i) => i !== interet);
    } else if (nouveaux.length < 4) {
      nouveaux.push(interet);
    }
    setFormData({ ...formData, interets: nouveaux });
  };

  const handleSave = async () => {
    const dataToSend = {
      bio: formData.bio,
      interets: formData.interets.join(",")
    };
    try {
      await ProfilAPI.update(user.id_utilisateur, dataToSend);
      setProfil({ ...profil, ...dataToSend });
      setIsEditing(false);
      alert("Profil mis à jour !");
    } catch (err) {
      alert("Erreur lors de la sauvegarde.");
    }
  };

  if (loading) return <div className="conteneur-profil">Chargement...</div>;
  if (!profil) return <div className="conteneur-profil">Profil introuvable.</div>;

  return (
    <div id="MainDiv">
      <Header />
      <main className="conteneur-profil">
        {!isEditing ? (
          <div className="entete-profil">
            <img 
              src={profil.photos?.[0]?.url_photo || "/img/default.jpg"} 
              alt="Profil" 
            />
            <div className="infos-profil">
              <h1>{profil.prenom} {profil.nom}</h1>
              <p className="age-ville">
                {calculerAge(profil.date_naissance)} ans • {profil.adresse}
              </p>
              
              <div className="infos-supplementaires">
                <p><strong>Genre :</strong> {profil.genre}</p>
                <p><strong>Taille :</strong> {profil.taille} cm</p>
                <p><strong>Inscrit le :</strong> {formatDate(profil.date_inscription)}</p>
              </div>

              <p className="bio">{profil.bio || "Aucune bio rédigée."}</p>

              <div className="interets">
                {(profil.interets || profil.mes_interets || "").split(",").map((i, idx) => (
                  i.trim() && <span key={idx} className="etiquette-interet">{i.trim()}</span>
                ))}
              </div>

              <button onClick={() => setIsEditing(true)} className="bouton-modifier">
                Modifier mon profil
              </button>
            </div>
          </div>
        ) : (
          <section className="edition-profil">
            <h2>Modifier mon profil</h2>
            
            <label>Ma Bio</label>
            <textarea 
              className="zone-texte-edition"
              value={formData.bio} 
              onChange={(e) => setFormData({...formData, bio: e.target.value})}
              placeholder="Parle-nous de toi..."
            />

            <p className="interets-titre" style={{marginTop: '20px'}}>Mes Intérêts (max 4)</p>
            <div className="conteneur-interets">
              {listeInterets.map(i => (
                <button 
                  key={i}
                  type="button"
                  className={`pilule-interet ${formData.interets.includes(i) ? "selectionne" : ""}`}
                  onClick={() => toggleInteret(i)}
                >
                  {i}
                </button>
              ))}
            </div>

            <div className="actions-edition">
              <button onClick={handleSave} className="bouton-modifier">Enregistrer</button>
              <button onClick={() => setIsEditing(false)} className="bouton-annuler">Annuler</button>
            </div>

            <div style={{ marginTop: '30px', border: '1px dashed #ccc', padding: '15px', borderRadius: '8px' }}>
                <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>Ajouter une photo de profil</label>
                <input 
                    type="file" 
                    accept="image/*"
                    onChange={async (e) => {
                        const file = e.target.files[0];
                        if (file) {
                            try {
                                const data = await ProfilAPI.addPhoto(user.id_utilisateur, file);
                                setProfil({ 
                                    ...profil, 
                                    photos: [...(profil.photos || []), { url_photo: data.url_photo }] 
                                });
                                alert("Photo ajoutée avec succès !");
                            } catch (err) {
                                alert("Erreur upload : " + err.message);
                            }
                        }
                    }} 
                />
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}