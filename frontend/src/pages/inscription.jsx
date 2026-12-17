import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../style/inscription.css';
import Header from '../components/header';
import Footer from '../components/footer';

const Inscription = () => {
  const navigate = useNavigate(); 
 

  const [formData, setFormData] = useState({
    email: '', mot_de_passe: '', confirmation_mdp: '', nom: '', prenom: '', ville: '', code_postal: '', genre: '', taille: '', jour: '', mois: '', annee: '',
    interets: []
  });

  const [errors, setErrors] = useState({});

  const listeInterets = [
    "Cafe", "Lecture", "Voyage", "Natation", "Cuisine", 
    "Musique", "Peinture", "Musees", "Yoga", "Cinema", 
    "Code", "Gaming", "Series", "Dessin", "Football", 
    "Basket", "Escalade", "Picnic", "Histoire", "Photographie"
  ];

  const toggleInteret = (interetClique) => {
    let nouveauxInterets = [...formData.interets];
    
    if (nouveauxInterets.includes(interetClique)) {
      nouveauxInterets = nouveauxInterets.filter(i => i !== interetClique);
    } 
    else if (nouveauxInterets.length < 4) {
      nouveauxInterets.push(interetClique);
    }
    
    setFormData({ ...formData, interets: nouveauxInterets });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const validateForm = () => {
    let newErrors = {};
    
    if (!formData.email) {
      newErrors.email = "Veuillez entrer un email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "L'adresse email est invalide.";
    }

    const mdpRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!formData.mot_de_passe) {
      newErrors.mot_de_passe = "Le mot de passe est requis.";
    } else if (!mdpRegex.test(formData.mot_de_passe)) {
      newErrors.mot_de_passe = "Min 8 caractères, une majuscule, un chiffre et un signe spécial.";
    }

    if (formData.mot_de_passe !== formData.confirmation_mdp) {
      newErrors.confirmation_mdp = "Les mots de passe ne correspondent pas.";
    }

    const cpRegex = /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i;
    if (!formData.code_postal) {
      newErrors.code_postal = "Le code postal est requis.";
    } else if (!cpRegex.test(formData.code_postal)) {
      newErrors.code_postal = "Format invalide (Ex: H2X 2M1).";
    }

    if (!formData.jour || !formData.mois || !formData.annee) {
      newErrors.date = "Date de naissance incomplète.";
    } else {
      const dateNaissance = new Date(`${formData.annee}-${formData.mois}-${formData.jour}`);
      const aujourdhui = new Date();
      let age = aujourdhui.getFullYear() - dateNaissance.getFullYear();
      const m = aujourdhui.getMonth() - dateNaissance.getMonth();
      if (m < 0 || (m === 0 && aujourdhui.getDate() < dateNaissance.getDate())) {
        age--;
      }
      if (age < 18) {
        newErrors.date = "Vous devez avoir au moins 18 ans.";
      }
    }

    if (!formData.prenom) newErrors.prenom = "Le prénom est requis.";
    if (!formData.nom) newErrors.nom = "Le nom est requis.";
    if (!formData.ville) newErrors.ville = "La ville est requise.";
    if (!formData.genre) newErrors.genre = "Sélectionnez votre genre.";
    if (!formData.taille) newErrors.taille = "La taille est requise.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const date_naissance = `${formData.annee}-${formData.mois}-${formData.jour}`;

    const dataToSend = {
      email: formData.email,
      mot_de_passe: formData.mot_de_passe,
      nom: formData.nom,
      prenom: formData.prenom,
      genre: formData.genre,
      date_naissance: date_naissance,
      adresse: formData.ville,
      code_postal: formData.code_postal,
      taille: formData.taille,
      interets: formData.interets.join(', ') 
    };
    
    try {
      const response = await fetch('http://localhost:4000/utilisateurs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend)
      });

      if (response.ok) {
        alert("Inscription réussie sur Matchy ! Connectez-vous maintenant.");
        navigate('/'); 
      } else {
        const data = await response.json();
        alert("Erreur : " + (data.error || "Problème serveur"));
      }
    } catch (err) {
      console.error('Erreur fetch :', err);
      alert("Impossible de joindre le serveur.");
    }
  };

  const jours = Array.from({ length: 31 }, (_, i) => i + 1);
  const mois = [
    { v: '01', n: 'Janvier' }, { v: '02', n: 'Février' }, { v: '03', n: 'Mars' },
    { v: '04', n: 'Avril' }, { v: '05', n: 'Mai' }, { v: '06', n: 'Juin' },
    { v: '07', n: 'Juillet' }, { v: '08', n: 'Août' }, { v: '09', n: 'Septembre' },
    { v: '10', n: 'Octobre' }, { v: '11', n: 'Novembre' }, { v: '12', n: 'Décembre' }
  ];
  const annees = Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i);

  return (
    <>
    <Header />
    <div className="inscription-page">

      <div id='imagetop'>
        <img id='imaget' src="../images/pexels-d-ng-nhan-324384-1021145.jpg" alt="Matchy Top" />
      </div>

      <div className="inscription-container">
        <h2>Lancez-vous sur Matchy</h2>
        <p className="subtitle">Inscrivez-vous pour découvrir des profils qui partagent vos centres d’intérêt.</p>
        <br />
        <form onSubmit={handleSubmit} className="inscription-form" noValidate>
          
          <div className="form-group">
            <input type="email" name="email" placeholder="Adresse courriel" onChange={handleChange} className={errors.email ? "input-error" : ""} />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <input type="password" name="mot_de_passe" placeholder="Mot de passe" onChange={handleChange} className={errors.mot_de_passe ? "input-error" : ""} />
            {errors.mot_de_passe && <span className="error-text">{errors.mot_de_passe}</span>}
          </div>

          <div className="form-group">
            <input type="password" name="confirmation_mdp" placeholder="Confirmer le mot de passe" onChange={handleChange} className={errors.confirmation_mdp ? "input-error" : ""} />
            {errors.confirmation_mdp && <span className="error-text">{errors.confirmation_mdp}</span>}
          </div>

          <div className="form-group">
            <div className="date-group">
              <select name="jour" onChange={handleChange} className={errors.date ? "input-error" : ""}>
                <option value="" hidden>Jour</option>
                {jours.map(j => <option key={j} value={j < 10 ? `0${j}` : j}>{j}</option>)}
              </select>
              <select name="mois" onChange={handleChange} className={errors.date ? "input-error" : ""}>
                <option value="" hidden>Mois</option>
                {mois.map(m => <option key={m.v} value={m.v}>{m.n}</option>)}
              </select>
              <select name="annee" onChange={handleChange} className={errors.date ? "input-error" : ""}>
                <option value="" hidden>Année</option>
                {annees.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            {errors.date && <span className="error-text">{errors.date}</span>}
          </div>

          <div className="form-group">
            <input type="text" name="prenom" placeholder="Prénom" onChange={handleChange} className={errors.prenom ? "input-error" : ""} />
            {errors.prenom && <span className="error-text">{errors.prenom}</span>}
          </div>

          <div className="form-group">
            <input type="text" name="nom" placeholder="Nom" onChange={handleChange} className={errors.nom ? "input-error" : ""} />
            {errors.nom && <span className="error-text">{errors.nom}</span>}
          </div>

          <div className="form-group">
            <input type="text" name="ville" placeholder="Ville" onChange={handleChange} className={errors.ville ? "input-error" : ""} />
            {errors.ville && <span className="error-text">{errors.ville}</span>}
          </div>

          <div className="form-group">
            <input type="text" name="code_postal" placeholder="Code Postal (Ex: H2X 2M1)" onChange={handleChange} className={errors.code_postal ? "input-error" : ""} />
            {errors.code_postal && <span className="error-text">{errors.code_postal}</span>}
          </div>

          <div className="form-group">
            <select name="genre" onChange={handleChange} className={errors.genre ? "input-error" : ""}>
              <option value="" hidden>Sélectionnez votre genre</option>
              <option value="Homme">Homme</option>
              <option value="Femme">Femme</option>
              <option value="Autre">Autre</option>
            </select>
            {errors.genre && <span className="error-text">{errors.genre}</span>}
          </div>

          <div className="form-group">
            <div className="input-with-unit">
              <input type="number" name="taille" placeholder="Taille" onChange={handleChange} className={errors.taille ? "input-error" : ""} />
              <span className="unit">cm</span>
            </div>
            {errors.taille && <span className="error-text">{errors.taille}</span>}
          </div>
          
          <div className="form-group interets-section">
            <p className="interets-titre" style={{textAlign: "left", fontWeight: "bold"}}>Vos centres d'intérêt :</p>
            <div className="interets-container">
              {listeInterets.map((interet) => (
                <button
                  key={interet}
                  type="button" 
                  className={`interet-pill ${formData.interets.includes(interet) ? 'selected' : ''}`}
                  onClick={() => toggleInteret(interet)}
                >
                  {interet}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="submit-btn">S'inscrire</button>
        </form>
      </div>
    </div>
    <Footer />
    </>
  );
};

export default Inscription;