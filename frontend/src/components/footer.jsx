import React from 'react';
import '../style/footer.css';

function Footer() {
  return (
    <footer>
      <div id="nom2">
        <p>Matchy</p>
      </div>
      <div id="autres">
        <a className="aa" href="#">Mentions légales</a>
        <a className="aa" href="#">Contacts</a>
        <a className="aa" href="#">À propos</a>
        <a className="aa" href="#">Réseaux sociaux</a>
      </div>
      <div>
        <p> ⓒ 2026 Matchy</p>
      </div>
    </footer>
  );
}

export default Footer;