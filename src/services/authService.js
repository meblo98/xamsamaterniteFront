import apiClient from "./api"; // Assurez-vous que le chemin est correct

export default {
  // connexion
  login(credentials) {
    return apiClient.post("/login", credentials);
  },

  acceptInvitation(payload) {
    return apiClient.post("/invitations/accept", payload);
  },

  requestPasswordReset(email) {
    return apiClient.post("/password/forgot", { email });
  },

  resetPassword(payload) {
    return apiClient.post("/password/reset", payload);
  },

  //   deconnexion
  logout() {
    return apiClient.post("/logout");
  },


  async profil(data) {
    const response = await apiClient.post("/profil", data);
    return response.data;
  },
  async getUser(){
    try {
      const response = await apiClient.get("/user-profile");
      return response.data;
    } catch (error) {
      // console.error(`Erreur lors de la recuperation du profil :`, error);
      // throw error;
    }
  }
};
