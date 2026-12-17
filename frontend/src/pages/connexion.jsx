import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext'; 
import '../style/connexion.css';

function Connexion() {
    const [email, setEmail] = useState('');
    const [mdp, setMdp] = useState('');
    const [erreur, setErreur] = useState('');
    
    const navigate = useNavigate();
    const { login } = useAuth(); 

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErreur('');

        try {
            const response = await axios.post('http://localhost:4000/utilisateurs/connexion', {
                email: email,
                mot_de_passe: mdp
            });

            
            const token = response.data.token;
            const utilisateur = response.data.utilisateur;

         
            login(utilisateur, token);

          
            navigate('/pagePrincipale');

        } catch (err) {
            const message = err.response?.data?.message || "Erreur de connexion au serveur";
            setErreur(message);
        }
    };

    return (
        <div className="card-connexion">
            <h2>Se connecter</h2>
            
            {erreur && (
                <p style={{ color: 'red', fontWeight: 'bold', textAlign: 'center' }}>
                    {erreur}
                </p>
            )}

            <form onSubmit={handleSubmit}>
                <input 
                    type="text" 
                    placeholder="Adresse courriel" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)} 
                    required
                />
                
                <input 
                    type="password" 
                    placeholder="Mot de passe" 
                    value={mdp}
                    onChange={(e) => setMdp(e.target.value)}
                    required
                />
                
                <div className="wrapper-bouton">
                    <button id="b1" type="submit">Se connecter</button>
                </div>
            </form>
        </div>
    );
}

export default Connexion;