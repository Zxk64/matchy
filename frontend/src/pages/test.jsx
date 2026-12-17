import React from 'react';
import { useAuth } from "../context/AuthContext";

function Test() {
  const { user } = useAuth();

  if (!user) {
    return <h2>Chargement des données de l'utilisateur...</h2>;
  }
  
  return (
    <div>
      <h1>Connexion reussi</h1>
      <h2>Bienvenu {user?.prenom}</h2> 
      <br />
      <p><strong>Prenom : </strong>{user.prenom}</p>
      <p><strong>Nom : </strong>{user.nom}</p>
      <p><strong>Email : </strong>{user.email}</p>
      <p><strong>MDP : </strong>{user.mot_de_passe}</p>
      <p><strong>Date de naissance : </strong>{user.date_naissance}</p>
      <p><strong>Adresse : </strong>{user.adresse}</p>
      <br /><br /><br /><br /><br /><br /><br /><br /><br /><br /><br />
      <p>{JSON.stringify(user)}</p>
    </div>
  );
}

export default Test;