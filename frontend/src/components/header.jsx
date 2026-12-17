import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../style/header.css';

function Header() {

  const navigate = useNavigate();
  const location = useLocation();

  const gererClicLogo = () => {
    if (location.pathname === "/inscription") {
      navigate("/");
    } else {
      navigate("/pagePrincipale");
    }
  };

  return (
    <>
      <header id='hcommun' >
        <div id="nom" onClick={gererClicLogo} style={{ cursor: 'pointer' }}>
          <h1>Matchy</h1>
          <img src="../images/heart (2).png" alt="Logo Matchy" id="logo-heart" />
        </div>
      </header>
    </>
  );
}

export default Header;