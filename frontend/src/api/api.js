const API_URL = "http://localhost:4000";

const api = async (url, options = {}) => {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`);
  }

  return response.json();
};

export const ProfilAPI = {
  
  get: (id) => api(`${API_URL}/utilisateurs/${id}`),

  update: (id, data) =>
    api(`${API_URL}/utilisateurs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  updatePhotoPrincipale: (id, photoId) =>
    api(`${API_URL}/utilisateurs/${id}/photo-principale`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId }),
    }),

  addPhoto: async (id, file) => {
    const formData = new FormData();
    formData.append('image', file); 

    const response = await fetch(`${API_URL}/utilisateurs/${id}/photos`, {
        method: "POST",
        body: formData, 
    });

    if (!response.ok) throw new Error("Erreur lors de l'upload de l'image");
    return response.json();
  },

  removePhoto: (id, photoId) =>
    api(`${API_URL}/utilisateurs/${id}/photos/${photoId}`, {
      method: "DELETE",
    }),
};

export const RandomUserAPI = {
  getRandomUsers: (nombre = 10) =>
    api(`https://randomuser.me/api/?results=${nombre}&nat=ca`),
};