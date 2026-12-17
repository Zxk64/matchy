import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/footer";
import Notification from "../components/notification";
import "../style/pagePrincipale.css";

const TOUS_LES_FILTRES = ["Plein air", "Cafe", "Lecture", "Voyage", "Hockey", "Cuisine", "Gaming", "Musique", "Peinture", "Musées", "Yoga", "Cinéma", "Code", "Séries", "Pizza", "Sport", "Photo", "Danse"];
const FILTRES_RAPIDES = ["Montréal", "Laval", "Québec", "Yoga", "Gaming", "Voyage"];

const calculerAge = (d) => {
  if (!d) return "?";
  const a = new Date(), n = new Date(d);
  let age = a.getFullYear() - n.getFullYear();
  if (a.getMonth() < n.getMonth() || (a.getMonth() === n.getMonth() && a.getDate() < n.getDate())) age--;
  return age;
};


const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const PhotoVide = ({ taille }) => (
  <div className="pp-avatar-placeholder" style={{ width: taille, height: taille }} >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  </div>
);

const CartePersonne = ({ personne, estActif, onClick }) => {
  const age = calculerAge(personne.date_naissance);
  return (
    <div className={`pp-person-card${estActif ? " active" : ""}`} onClick={() => onClick(personne.id_utilisateur)}>
      {personne.photoUrl ? (
        <img src={personne.photoUrl} alt="Profil" className="pp-avatar-placeholder" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: '50%' }} />
      ) : (
        <PhotoVide taille={44} />
      )}
      <div className="pp-person-info">
        <div className="pp-person-name">{personne.prenom} {personne.nom}, {age}</div>
        <div className="pp-person-meta">{personne.adresse}</div>
      </div>
      <div className="pp-person-badge online"></div>
    </div>
  );
};

const PanneauGauche = ({ personnes, idActuel, onSelectionner, filtresActifs, onBasculerFiltre, onEffacerFiltres, userCoords }) => {
  const [recherche, setRecherche] = useState("");
  const [montrerTous, setMontrerTous] = useState(false);
  const [distanceMax, setDistanceMax] = useState(null);

  const filtres = personnes.filter(p => {
    const rechercheTexte = recherche.toLowerCase().trim();

    const prenom = (p.prenom || "").toLowerCase();
    const nom = (p.nom || "").toLowerCase();
    const nomComplet = `${prenom} ${nom}`;
    const email = (p.email || "").toLowerCase();
    const bio = (p.bio || "").toLowerCase();
    const interets = (p.mes_interets || "").toLowerCase();
    const adresse = (p.adresse || "").toLowerCase();
    const codePostal = (p.code_postal || "").toLowerCase();

    const matchRech =
      !rechercheTexte ||
      prenom.includes(rechercheTexte) ||
      nom.includes(rechercheTexte) ||
      nomComplet.includes(rechercheTexte) ||
      email.includes(rechercheTexte) ||
      bio.includes(rechercheTexte) ||
      interets.includes(rechercheTexte) ||
      adresse.includes(rechercheTexte) ||
      codePostal.includes(rechercheTexte);

    const matchFilt =
      filtresActifs.length === 0 ||
      filtresActifs.some(f =>
        interets.includes(f.toLowerCase()) ||
        adresse.includes(f.toLowerCase())
      );

    let matchDist = true;

    if (distanceMax !== null && userCoords && p.coords) {
      const km = haversineKm(
        userCoords.lat,
        userCoords.lon,
        p.coords.lat,
        p.coords.lon
      );

      matchDist = km <= distanceMax;
    }

    return matchRech && matchFilt && matchDist;
  });

  return (
    <aside className="pp-panel-left">
      <div className="pp-panel-header">
        <div className="pp-panel-title">Près de toi</div>
        <div className="pp-search-bar">
          <span className="pp-search-icon">🔍</span>
          <input
            type="text" placeholder="Nom, intérêt ou bio…" value={recherche} onChange={e => setRecherche(e.target.value)} />
          {recherche && <button className="pp-search-clear" onClick={() => setRecherche("")}>✕</button>}
        </div>
      </div>

      <div className="pp-distance-filter">
        <div className="pp-distance-filter-header">
          <span>📍 Distance max</span>
          {distanceMax !== null
            ? <span className="pp-distance-value">{distanceMax} km</span>
            : <span className="pp-distance-value pp-distance-off">Désactivé</span>}
        </div>
        <div className="pp-distance-slider-row">
          <input
            type="range"
            min={5}
            max={300}
            step={5}
            value={distanceMax ?? 50}
            onChange={e => setDistanceMax(Number(e.target.value))}
            className="pp-distance-slider"
            disabled={distanceMax === null}
          />
          <button
            className={`pp-distance-toggle${distanceMax !== null ? " active" : ""}`}
            onClick={() => setDistanceMax(prev => prev === null ? 50 : null)}
          >
            {distanceMax !== null ? "✕" : "ON"}
          </button>
        </div>
      </div>

      <div className="pp-quick-filters">
        <div className="pp-quick-filters-row">
          {FILTRES_RAPIDES.map(f => (
            <button key={f} className={`pp-chip${filtresActifs.includes(f) ? " active" : ""}`} onClick={() => onBasculerFiltre(f)}>
              {f}{filtresActifs.includes(f) && <span className="pp-chip-x">✕</span>}
            </button>
          ))}
          <button className="pp-chip pp-chip-more" onClick={() => setMontrerTous(true)}>+ Filtres</button>
        </div>
        {filtresActifs.length > 0 && <button className="pp-clear-filters" onClick={onEffacerFiltres}>Tout effacer ({filtresActifs.length})</button>}
      </div>

      {montrerTous && (
        <div className="pp-filters-overlay" onClick={() => setMontrerTous(false)}>
          <div className="pp-filters-popup" onClick={e => e.stopPropagation()}>
            <div className="pp-filters-popup-header">
              <span>Tous les filtres</span>
              <button className="pp-filters-close" onClick={() => setMontrerTous(false)}>✕</button>
            </div>
            <div className="pp-filters-popup-grid">
              {TOUS_LES_FILTRES.map(f => (
                <button key={f} className={`pp-filter-tag${filtresActifs.includes(f) ? " active" : ""}`} onClick={() => onBasculerFiltre(f)}>
                  {f}{filtresActifs.includes(f) && <span>✕</span>}
                </button>
              ))}
            </div>
            <button className="pp-filters-popup-done" onClick={() => setMontrerTous(false)}>
              Appliquer ({filtresActifs.length} filtre{filtresActifs.length !== 1 ? "s" : ""})
            </button>
          </div>
        </div>
      )}

      <div className="pp-people-list">
        {filtres.length === 0 ? <div className="pp-empty-list">Aucun profil trouvé</div> :
          filtres.map(p => <CartePersonne key={p.id_utilisateur} personne={p} estActif={p.id_utilisateur === idActuel} onClick={onSelectionner} />)}
      </div>
    </aside>
  );
};

const PanneauProfil = ({ personne, user }) => {
  const age = calculerAge(personne.date_naissance);
  const interets = personne.mes_interets ? personne.mes_interets.split(",") : [];
  const [dist, setDist] = useState(null);
  const mapRef = useRef(null);
  const leafletMap = useRef(null);

  useEffect(() => {
    const getRouteDistance = async () => {
      let coordMoi, coordLui;

      try {
        if (!user?.code_postal || !personne?.code_postal) {
          setDist("?");
          return;
        }

        const cpMoi = user.code_postal.substring(0, 3).toUpperCase();
        const cpLui = personne.code_postal.substring(0, 3).toUpperCase();

        const [resMoi, resLui] = await Promise.all([
          axios.get(`https://api.zippopotam.us/ca/${cpMoi}`),
          axios.get(`https://api.zippopotam.us/ca/${cpLui}`)
        ]);

        coordMoi = { lat: parseFloat(resMoi.data.places[0].latitude), lon: parseFloat(resMoi.data.places[0].longitude) };
        coordLui = { lat: parseFloat(resLui.data.places[0].latitude), lon: parseFloat(resLui.data.places[0].longitude) };

        if (window.L) {
          if (leafletMap.current) leafletMap.current.remove();
          leafletMap.current = window.L.map(mapRef.current).setView([coordLui.lat, coordLui.lon], 13);
          window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(leafletMap.current);
          window.L.circle([coordLui.lat, coordLui.lon], { color: 'red', fillColor: '#f03', fillOpacity: 0.5, radius: 1000 }).addTo(leafletMap.current);
        }

        const osrmRes = await axios.get(`https://router.project-osrm.org/route/v1/driving/${coordMoi.lon},${coordMoi.lat};${coordLui.lon},${coordLui.lat}?overview=false`);
        if (osrmRes.data.routes.length > 0) {
          setDist(Math.round(osrmRes.data.routes[0].distance / 1000));
        }

      } catch (err) {
        if (coordMoi && coordLui) {
          const distVolOiseau = haversineKm(coordMoi.lat, coordMoi.lon, coordLui.lat, coordLui.lon);
          setDist(Math.round(distVolOiseau * 1.2));
        } else {
          setDist("?");
        }
      }
    };

    if (user?.code_postal && personne?.code_postal) {
      getRouteDistance();
    } else {
      setDist("?");
    }
  }, [personne, user]);

  return (
    <section className="pp-panel-center">
      <div className="pp-profile-scroll">
        <div className="pp-profile-block">
          <div className="pp-profile-img-wrap pp-no-photo">
            {personne.photoUrl ? (
              <img src={personne.photoUrl} alt="Profil principal" style={{ width: 140, height: 140, objectFit: 'cover', borderRadius: '50%' }} />
            ) : (
              <PhotoVide taille={140} />
            )}
            <div className="pp-profile-img-caption">
              <div className="pp-name-age">{personne.prenom} {personne.nom}, {age}</div>
              <div className="pp-tagline">{personne.genre}</div>
            </div>
          </div>
        </div>

        <div className="pp-profile-info-section">
          <div className="pp-section-label">À propos</div>
          <div className="pp-profile-info-grid">
            {[
              { icon: "📧", val: personne.email, sub: "Adresse courriel" },
              { icon: "📍", val: personne.code_postal, sub: dist ? `À environ ${dist} km par route` : "Calcul itinéraire..." },
              { icon: "🎂", val: `${age} ans`, sub: new Date(personne.date_naissance).toLocaleDateString('fr-CA') },
              { icon: "📏", val: `${personne.taille} cm`, sub: "Taille" }
            ].map((i, k) => (
              <div key={k} className="pp-info-pill">
                <span className="pp-info-pill-icon">{i.icon}</span>
                <div>
                  <div className="pp-info-pill-text">{i.val}</div>
                  <div className="pp-info-pill-sub">{i.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pp-profile-bio">
          <div className="pp-section-label">Bio</div>
          <p>{personne.bio || "Cet utilisateur n'a pas encore écrit de bio."}</p>
        </div>

        {interets.length > 0 && (
          <div className="pp-hobbies-wrap">
            <div className="pp-section-label">Centres d'intérêt</div>
            <div className="pp-hobby-tags">
              {interets.map((i, k) => <span key={k} className="pp-hobby-tag">{i.trim()}</span>)}
            </div>
          </div>
        )}

        <div className="pp-map-section" style={{ marginTop: "20px", padding: "0 20px 20px" }}>
          <div className="pp-section-label">Zone de localisation</div>
          <div ref={mapRef} style={{ height: "200px", width: "100%", borderRadius: "12px", border: "2px solid #eee" }}></div>
        </div>
      </div>
    </section>
  );
};

const PanneauActions = ({ personne, onAction }) => {
  const age = calculerAge(personne.date_naissance);
  return (
    <aside className="pp-panel-actions">
      <div className="pp-action-panel">
        <div className="pp-action-title">Actions</div>
        <div className="pp-quick-profile">
          <div className="pp-quick-profile-placeholder">
            {personne.photoUrl ? (
              <img src={personne.photoUrl} alt="Mini profil" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: '50%' }} />
            ) : (
              <PhotoVide taille={80} />
            )}
          </div>
          <div className="pp-quick-profile-info">
            <div className="pp-quick-name">{personne.prenom} {personne.nom}, {age}</div>
            <div className="pp-quick-sub">{personne.adresse}</div>
          </div>
        </div>
        <div className="pp-swipe-section">
          <div className="pp-swipe-label">Swipe</div>
          <div className="pp-swipe-row">
            <button className="pp-action-btn pp-btn-skip" onClick={() => onAction("skip")}>✕</button>
            <button className="pp-action-btn pp-btn-like" onClick={() => onAction("like")}>♥</button>
          </div>
          <div className="pp-btn-tooltip">← Passer &nbsp;&nbsp;&nbsp; Aimer →</div>
        </div>
        <button className="pp-btn-fav" onClick={() => onAction("fav")}>⭐ Ajouter aux favoris</button>
        <div className="pp-btn-tooltip">Revenir à ce profil plus tard</div>
      </div>
    </aside>
  );
};

const BarreNavigation = ({ onNaviguer, user }) => {
  const [onglet, setOnglet] = useState("Découvrir");


  const photoProfil = user?.photoUrl || user?.photos?.[0]?.url_photo || user?.url_photo;

  return (
    <header className="pp-topbar">
      <div className="pp-topbar-left">
        <div className="pp-logo" onClick={() => onNaviguer("/")} style={{ cursor: 'pointer' }}>
          <span className="pp-logo-texte">Matchy</span>
          <img src="../images/heart (2).png" alt="Matchy" height="36" />
        </div>
        <nav className="pp-topbar-nav">
          <button className={`pp-nav-btn${onglet === "Découvrir" ? " active" : ""}`} onClick={() => setOnglet("Découvrir")}>🔥 Découvrir</button>
          <button className={`pp-nav-btn${onglet === "Favoris" ? " active" : ""}`} onClick={() => { setOnglet("Favoris"); onNaviguer("/favoris"); }}>❤️ Favoris</button>
          <button className={`pp-nav-btn${onglet === "Matchs" ? " active" : ""}`} onClick={() => { setOnglet("Matchs"); onNaviguer("/matchs"); }}>💬 Matchs</button>
        </nav>
      </div>
      
      <div className="pp-topbar-right" onClick={() => onNaviguer("/profil")} style={{ cursor: 'pointer' }}>
        <button className="pp-avatar-btn">
          {photoProfil ? (
            <img 
              src={photoProfil} 
              alt="Mon Profil" 
              style={{ 
                width: "34px", 
                height: "34px", 
                objectFit: 'cover', 
                borderRadius: '50%', 
                display: 'block',
                border: '2px solid #fe2c55' 
              }} 
            />
          ) : (
            /* Si aucune photo n'est trouvée, on affiche le placeholder gris */
            <PhotoVide taille={34} />
          )}
        </button>
      </div>
    </header>
  );
};

const PagePrincipale = () => {
  const { user } = useAuth();
  const [personnes, setPersonnes] = useState([]);
  const [visibles, setVisibles] = useState([]);
  const [idSelect, setIdSelect] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [filtres, setFiltres] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [userCoords, setUserCoords] = useState(null);
  const nav = useNavigate();
  const compteur = useRef(0);

  const geocode = async (cp) => {
    try {
      const fsa = cp.substring(0, 3).toUpperCase();
      const res = await axios.get(`https://api.zippopotam.us/ca/${fsa}`);
      return {
        lat: parseFloat(res.data.places[0].latitude),
        lon: parseFloat(res.data.places[0].longitude)
      };
    } catch {
      return null;
    }
  };

  useEffect(() => {
    fetch("http://localhost:4000/utilisateurs")
      .then(r => r.json())
      .then(async d => {
        if (user?.code_postal) {
          const coords = await geocode(user.code_postal);
          setUserCoords(coords);
        }

        const avecCoords = await Promise.all(
          d.map(async p => ({
            ...p,
            coords: p.code_postal ? await geocode(p.code_postal) : null
          }))
        );

        const sansMoi = avecCoords.filter(p => p.id_utilisateur !== user.id_utilisateur);
        setPersonnes(avecCoords);
        setVisibles(sansMoi);
        if (sansMoi.length > 0) setIdSelect(sansMoi[0].id_utilisateur);
        setChargement(false);
      })
      .catch(() => {
        setErreur("Impossible de charger les utilisateurs. Le serveur est-il démarré ?");
        setChargement(false);
      });
  }, [user]);
useEffect(() => {
  if (!user) return;


  const userId = Number(user.id_utilisateur ?? user.id ?? user.userId);
  
   console.log("USER:", user);
  console.log("ID UTILISATEUR NORMALISÉ:", userId);

  axios
    .get(`http://localhost:4000/utilisateurs/notifications?id_utilisateur=${userId}`)
    .then(res => {

      const normalized = res.data.map(n => ({
        ...n,
        userId: Number(n.userId)
      }));
      setNotifs(normalized);
    })
    .catch(err => console.error("Erreur chargement notifications:", err));
}, [user]);

const addNotif = (msg, type, idP) => {
  const id = ++compteur.current;
  const heure = new Date().toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });
  setNotifs(prev => [{ id, message: msg, type, heure, idPersonne: idP || null }, ...prev].slice(0, 20));
};

const passerSuivant = () => {
  const idx = visibles.findIndex(p => p.id_utilisateur === idSelect);
  const next = visibles[(idx + 1) % visibles.length];
  if (next) setIdSelect(next.id_utilisateur);
};


const handleDelete = async (id) => {
  try {
    await axios.delete(`http://localhost:4000/utilisateurs/notifications/${id}`);
    setNotifs(prev => prev.filter(n => n._id !== id && n.id !== id));
  } catch (err) {
    console.error("Erreur suppression notification :", err);
  }
};

const action = (type) => {
  const p = personnes.find(x => x.id_utilisateur === idSelect);
  if (!p) return;

  const monId = Number(user.id_utilisateur); 

  if (type === "like") {
    axios.post("http://localhost:4000/matchs", {
      id_expediteur: monId,
      id_receveur: p.id_utilisateur
    })
      .then(() => {
        axios.get(`http://localhost:4000/utilisateurs/notifications?id_utilisateur=${monId}`)
          .then(res => {
            const normalized = res.data.map(n => ({
              ...n,
              userId: Number(n.userId)
            }));
            setNotifs(normalized);
          })
          .catch(err => console.error("Erreur refresh notifications:", err));
      })
      .catch(err => console.error("Erreur like BDD :", err));

    setVisibles(prev => prev.filter(x => x.id_utilisateur !== idSelect));
    setTimeout(passerSuivant, 300);
  }

  else if (type === "skip") {
    addNotif(`${p.prenom} ${p.nom} passé·e`, "skip", null);
    setTimeout(passerSuivant, 300);
  }

  else if (type === "fav") {
    const token = localStorage.getItem('token');

    axios.post("http://localhost:4000/likes", {
      id_expediteur: monId,
      id_receveur: p.id_utilisateur
    }, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(async () => {
      const refreshed = await axios.get(
        `http://localhost:4000/utilisateurs/notifications?id_utilisateur=${monId}`
      );

      const normalized = refreshed.data.map(n => ({
        ...n,
        userId: Number(n.userId)
      }));

      setNotifs(normalized);
    })
    .catch(err => {
      console.error("🔥 ERREUR FAV :", err);
      console.error("🔥 ERREUR FAV DATA :", err.response?.data);
      console.error("🔥 ERREUR FAV STATUS :", err.response?.status);
    });
  }
};

const toggleFiltre = (f) => setFiltres(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]);

const personne = visibles.find(p => p.id_utilisateur === idSelect) || personnes.find(p => p.id_utilisateur === idSelect);

return (
  <div className="pp-app">
    <BarreNavigation onNaviguer={nav} user={user} />
    <main className="pp-main">
      {chargement && <div className="pp-loading">Chargement des profils…</div>}
      {erreur && <div className="pp-erreur">{erreur}</div>}
      {!chargement && !erreur && personne && (
        <>
          <PanneauGauche
            personnes={visibles}
            idActuel={idSelect}
            onSelectionner={setIdSelect}
            filtresActifs={filtres}
            onBasculerFiltre={toggleFiltre}
            onEffacerFiltres={() => setFiltres([])}
            userCoords={userCoords}
          />
          <PanneauProfil personne={personne} user={user} />
          <PanneauActions personne={personne} onAction={action} />
          <Notification notifications={notifs} onSelectionner={setIdSelect} onDelete={handleDelete} />
        </>
      )}
      {!chargement && !erreur && visibles.length === 0 && <div className="pp-loading">Vous avez vu tous les profils !</div>}
    </main>
    <Footer />
  </div>
  );
};

export default PagePrincipale;