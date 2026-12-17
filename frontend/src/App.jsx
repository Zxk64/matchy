import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import Accueil from './pages/accueil';
import Profil from './pages/profil';
import Inscription from './pages/inscription';
import PagePrincipale from './pages/pagePrincipale';
import Favoris from "./pages/favoris";
import Test from './pages/test'; 

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/test" element={<Test />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/pagePrincipale" element={<PagePrincipale />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/favoris" element={<Favoris />} />
                    <Route path="*" element={<div style={{padding: '50px'}}><h1>404 - Page non trouvée</h1></div>} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;