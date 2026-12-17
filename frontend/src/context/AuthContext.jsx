import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [chargementAuth, setChargementAuth] = useState(true);

  // Vérifie si l'utilisateur a un jeton valide à chaque fois qu'il ouvre ou rafraîchit l'application
  useEffect(() => {
    const verifierSession = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setChargementAuth(false);
        return;
      }

      try {
        const response = await axios.get('http://localhost:4000/utilisateurs/session/moi', {
          headers: {
            Authorization: `Bearer ${token}` // On présente le jeton au "videur" du backend
          }
        });

        localStorage.setItem('user', JSON.stringify(response.data));
        setUser(response.data);

      } catch (err) {
        // Si le token est expiré ou invalide, on nettoie tout
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      } finally {
        setChargementAuth(false);
      }
    };

    verifierSession();
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('user', JSON.stringify(userData));

    if (token) {
      localStorage.setItem('token', token);
    }

    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, chargementAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);