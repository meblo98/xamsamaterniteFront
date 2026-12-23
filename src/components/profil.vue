<template>
  <Layout>
    <div class="container-xl px-4 mt-4">
      <div class="row">
        <div class="col-xl-4">
          <!-- Profile picture card-->
          <div class="card mb-4 mb-xl-0">
            <div class="card-header">Image du profil</div>
            <div class="card-body text-center">
              <!-- Profile picture image-->
              <img
                class="img-account-profile rounded-circle mb-2"
                :src="imageUrl"
                alt="Profile Image"
              />
              <!-- Profile picture help block-->
              <div class="small font-italic text-muted mb-4">
                JPG ou PNG d'une taille maximale de 2 Mo
              </div>
              <!-- Profile picture upload button-->
              <input type="file" accept="image/jpeg,image/png" @change="handleFileUpload" />
            </div>
          </div>
          <div v-if="role === 'patiente'" class="card ai-profile-card">
            <div class="card-body">
              <span class="ai-icon">IA</span>
              <h2>Assistant santé</h2>
              <p>
                Posez vos questions sanitaires et obtenez des informations
                préventives avec prudence.
              </p>
              <router-link
                class="btn btn-primary"
                to="/assistant-patiente"
              >
                Ouvrir l'assistant IA
              </router-link>
            </div>
          </div>
        </div>
        <div class="col-xl-8">
          <!-- Account details card-->
          <div class="card mb-4">
            <div class="card-header">Détails du compte</div>
            <div class="card-body">
              <form @submit.prevent="submitForm">
                <!-- Form Row-->
                <div class="row gx-3 mb-3">
                  <div class="col-md-6">
                    <label class="small mb-1" for="prenom">Prenom</label>
                    <input
                      class="form-control"
                      id="prenom"
                      v-model="profile.prenom"
                      type="text"
                      placeholder="Entrez votre prénom"
                    />
                  </div>
                  <div class="col-md-6">
                    <label class="small mb-1" for="inputPasswordConfirmation"
                      >Confirmer le nouveau mot de passe</label
                    >
                    <input
                      class="form-control"
                      id="inputPasswordConfirmation"
                      v-model="profile.password_confirmation"
                      type="password"
                      autocomplete="new-password"
                    />
                  </div>
                  <div class="col-md-6">
                    <label class="small mb-1" for="nom">Nom</label>
                    <input
                      class="form-control"
                      id="nom"
                      v-model="profile.nom"
                      type="text"
                      placeholder="Entrez votre nom"
                    />
                  </div>
                </div>
                <div class="row gx-3 mb-3">
                  <div class="col-md-6">
                    <label class="small mb-1" for="telephone">Téléphone</label>
                    <input
                      class="form-control"
                      id="telephone"
                      v-model="profile.telephone"
                      type="text"
                      placeholder="Entrez votre téléphone"
                    />
                  </div>
                  <div class="col-md-6">
                    <label class="small mb-1" for="adresse">Adresse</label>
                    <input
                      class="form-control"
                      id="adresse"
                      v-model="profile.adresse"
                      type="text"
                      placeholder="Entrez votre adresse"
                    />
                  </div>
                </div>
                <div class="mb-3">
                  <label class="small mb-1" for="email">Email</label>
                  <input
                    class="form-control"
                    id="email"
                    v-model="profile.email"
                    type="email"
                    placeholder="Entrez votre email"
                  />
                </div>
                <div class="row gx-3 mb-3">
                  <div class="col-md-6">
                    <label class="small mb-1" for="old_password"
                      >Ancien mot de passe</label
                    >
                    <input
                      class="form-control"
                      id="old_password"
                      v-model="profile.old_password"
                      type="password"
                      placeholder="Entrez votre ancien mot de passe"
                    />
                  </div>
                  <div class="col-md-6">
                    <label class="small mb-1" for="inputNewPassword"
                      >Nouveau mot de passe</label
                    >
                    <input
                      class="form-control"
                      id="inputNewPassword"
                      v-model="profile.password"
                      type="password"
                      placeholder="Entrez votre nouveau mot de passe"
                    />
                  </div>
                </div>
                <button class="btn btn-primary" type="submit">
                  Enregistrer les changements
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
import authService from "@/services/authService";
import Layout from "./layouts/Layout.vue";
import Swal from "sweetalert2";
import { loadProfilePhoto, releaseProfilePhoto } from "@/services/profilePhotoService";
import defaultAvatar from "@/assets/images/profil.jpeg";

export default {
  components: {
    Layout,
  },
  data() {
    return {
      profile: {
        prenom: "",
        nom: "",
        email: "",
        telephone: "",
        adresse: "",
        old_password: "",
        password: "",
        password_confirmation: "",
        photo: null, // URL de la photo
      },
      imageUrl: defaultAvatar,
      profilePhotoObjectUrl: null,
      selectedFile: null, // Fichier sélectionné
    };
  },
  beforeUnmount() {
    releaseProfilePhoto(this.profilePhotoObjectUrl);
  },
  computed: {
    role() {
      return localStorage.getItem("role");
    },
  },

  methods: {
    async fetchProfile() {
      try {
        // Appel API pour récupérer les données de l'utilisateur
        const response = await authService.getUser();
        const userData = response.user;
        
        if (userData) {
          // Assurez-vous de mettre à jour le modèle profile directement
          this.profile.prenom = userData.prenom;
          this.profile.nom = userData.nom;
          this.profile.email = userData.email;
          this.profile.telephone = userData.telephone;
          this.profile.adresse = userData.adresse;
          releaseProfilePhoto(this.profilePhotoObjectUrl);
          this.profilePhotoObjectUrl = null;
          if (userData.photo) {
            try {
              this.profilePhotoObjectUrl = await loadProfilePhoto(userData.id);
              this.imageUrl = this.profilePhotoObjectUrl;
            } catch {
              this.imageUrl = defaultAvatar;
            }
          } else {
            this.imageUrl = defaultAvatar;
          }
          // this.profile.photo = userData.photo; // Ajoutez si nécessaire
        }
      } catch (error) {
        this.imageUrl = "/src/assets/images/profil.jpg";
      }
    },
    // Gestion du téléchargement de fichier
    handleFileUpload(event) {
      this.selectedFile = event.target.files[0];
    },
    // Soumettre le formulaire pour mettre à jour le profil
    async submitForm() {
      const formData = new FormData();
      formData.append("prenom", this.profile.prenom);
      formData.append("nom", this.profile.nom);
      formData.append("email", this.profile.email);
      formData.append("telephone", this.profile.telephone);
      formData.append("adresse", this.profile.adresse);
      if (this.profile.password) {
        formData.append("old_password", this.profile.old_password);
        formData.append("password", this.profile.password);
        formData.append("password_confirmation", this.profile.password_confirmation);
      }

      // Ajout de la photo si elle est sélectionnée
      if (this.selectedFile) {
        formData.append("photo", this.selectedFile);
      }

      try {
        const result = await authService.profil(formData);
        if (result.password_changed) {
          localStorage.removeItem("token");
          localStorage.removeItem("role");
          localStorage.removeItem("user");
          await this.$router.replace({ name: "login" });
          return;
        }
        Swal.fire({
          title: "Succès!",
          text: "Profil mis à jour avec succès !",
          icon: "success",
          timer: 1000, 
        });
        window.location.reload();
      } catch (error) {
        Swal.fire({
          title: "Mise à jour impossible",
          text: "Vérifiez les champs et réessayez.",
          icon: "error",
        });
      }
    },
  },
  mounted() {
    this.fetchProfile(); 
  },
};
</script>

<style lang="css">
.img-account-profile {
  height: 10rem;
}
.rounded-circle {
  border-radius: 50% !important;
}
.card {
  box-shadow: 0 0.15rem 1.75rem 0 rgb(33 40 50 / 15%);
}
.ai-profile-card {
  margin-top: 1.5rem;
  border: 0;
  background: linear-gradient(135deg, #f1edff, #ffffff);
}
.ai-profile-card h2 {
  margin-top: 0.75rem;
  color: #24176b;
  font-size: 1.35rem;
}
.ai-profile-card p {
  color: #5f6677;
}
.ai-icon {
  display: inline-grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: #6932f9;
  color: white;
  font-weight: 700;
}
</style>
