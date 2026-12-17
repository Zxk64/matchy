import React from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/footer';
import Connexion from './connexion';
import '../style/accueil.css';

function Accueil() {
  const navigate = useNavigate();

  return (
    <>
      <header id='headeraccueil' >
        <div id="haut">
          <div id="gauche">
            <div id="logo">
              <p id="nommarque">Matchy</p>
              <img src="../images/heart (1).png" alt="" width="80px" />
            </div>
          </div>
          <div id="droit">
            <a href="#" style={{ textDecoration: 'none', fontSize: '25px', marginRight: '10px', color: 'inherit' }}>
              Aide
            </a>
            <button className="bouttonc" onClick={() => navigate('/inscription')}>Créer un compte</button>
          </div>
        </div>
        <div id="bas">
          <p className="phraseAC">Trouvez votre moitié</p>
          <p className="phraseAC">dès aujourd'hui</p>
        </div>
      </header>
      <div>
        <Connexion />
      </div>
      <main>
        <div id="c1">
          <div id="c11">
            <p className="titre">Notre raison</p>
            <p className="titre">d'être est de</p>
            <p className="titre">rapprocher les</p>
            <p className="titre">gens de l'amour.</p>
            <br />
            <p>Nous souhaitons que nos membres</p>
            <p>nouent des relations significatives et</p>
            <p>authentiques qui suscitent confiance et </p>
            <p>joie.</p>
          </div>
          <img className="ex" src="../images/pexels-wendywei-2719500.jpg" alt="" width="300px" height="400px"/>
        </div>
        <br />
        <div id="c2">
          <img className="ex" src="../images/pexels-jasminecarter-888894.jpg" alt="" width="300px"/>
          <div id="c22">
            <p className="titre">Nous sommes des</p>
            <p className="titre">scientifiques de l'amour.</p>
            <br />
            <p>Nos chercheurs, analystes comportementaux et</p>
            <p>spécialistes en relations amoureuses de Matchy</p>
            <p>étudient les utilisateurs et leur compatibilité afin </p>
            <p>d'améliorer Matchy pour vous. Et on est devenus</p>
            <p>plutôt bons dans ce domaine.</p>
          </div>
        </div>
        <div id="c3">
          <p style={{ fontSize: '40px' }}>Commencez dès maintenant</p>
          <br />
          <button className="bouttonc" onClick={() => navigate('/inscription')}>Créer un compte</button>
        </div>
      </main>
      <br />
      <Footer />
    </>
  );
}

export default Accueil;