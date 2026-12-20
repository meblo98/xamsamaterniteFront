<template>
  <Layout>
    <section class="patient-hero">
      <div>
        <span class="hero-eyebrow">Espace patiente</span>
        <h1>Bonjour {{ patientName }}</h1>
        <p>
          Retrouvez vos rendez-vous, vos conseils et votre assistant santé
          depuis une seule interface.
        </p>
      </div>
      <router-link class="assistant-callout" to="/assistant-patiente">
        <span class="assistant-icon">IA</span>
        <span>
          <strong>Parler à SamaSanté AI</strong>
          <small>Informations sanitaires avec prudence</small>
        </span>
        <b>→</b>
      </router-link>
    </section>

    <!-- Appointment Section -->
    <section class="appointment dashboard-appointments">
      <header class="section-header">
        <div>
          <span class="section-eyebrow">Votre suivi</span>
          <h2>Prochains rendez-vous</h2>
        </div>
        <router-link to="/rv-patiente">
          Voir tous
          <span aria-hidden="true">→</span>
        </router-link>
      </header>

      <div v-if="appointmentsLoading" class="appointment-loading">
        <span class="loader"></span>
        Chargement...
      </div>

      <div v-else-if="appointmentsError" class="appointment-empty error">
        <strong>{{ appointmentsError }}</strong>
        <button type="button" @click="fetchAppointments">Réessayer</button>
      </div>

      <div v-else-if="upcomingAppointments.length" class="appointment-cards">
        <AppointmentCard
          v-for="appointment in upcomingAppointments.slice(0, 3)"
          :key="appointment.id"
          :date="formatDate(appointment.date_rv)"
          :type="appointment.libelle"
          status="À venir"
        />
      </div>

      <div v-else class="appointment-empty">
        <span class="empty-icon">
          <i class="fas fa-calendar-check"></i>
        </span>
        <strong>Aucun rendez-vous à venir</strong>
        <p>Vos prochains rendez-vous apparaîtront ici.</p>
      </div>
    </section>

    <!-- Campaigns Section -->
    <section class="campaigns">
      <h2>Campagnes <a href="#">Voir toutes</a></h2>
      <div class="campaign-cards">
        <p v-if="campaigns.length === 0">
          Aucune campagne disponible pour le moment.
        </p>
        <!-- :image="`https://certif.lomouhamedelbachir.simplonfabriques.com/storage/${campagne.image}`" -->

        <CampaignCard
          v-for="campagne in campaigns.slice(0, 4)"
          :image="`http://127.0.0.1:8000/storage//${campagne.image}`"
          :key="campagne.id"
          :title="campagne.nom"
          :date="formatDate(campagne.date_debut)"
          :location="campagne.lieu"
          :campagneId="campagne.id"
        />
      </div>
    </section>

    <!-- Advice Section -->
    <section class="advice">
      <h2>Conseils <a href="#">Voir tous</a></h2>
      <div class="advice-videos">
        <p v-if="adviceVideos.length === 0">
          Aucun conseil disponible pour le moment.
        </p>
        <AdviceVideo
          v-for="video in adviceVideos.slice(0, 4)"
          :key="video.id"
          :image="video.image"
        />
      </div>
    </section>
  </Layout>
</template>

<script>
import Layout from "@/components/layouts/Layout.vue";
import AppointmentCard from "@/components/AppointmentCard.vue";
import CampaignCard from "@/components/CampaignCard.vue";
import AdviceVideo from "@/components/AdviceVideo.vue";
import consultationService from "@/services/consultationService";
import campagneService from "@/services/campagneService";
import conseilService from "@/services/conseilService";
import authService from "@/services/authService";

export default {
  components: {
    Layout,
    AppointmentCard,
    CampaignCard,
    AdviceVideo,
  },
  data() {
    return {
      rv: [],
      appointmentsLoading: true,
      appointmentsError: "",
      campaigns: [],
      adviceVideos: [],
      patientName: "Patiente",
    };
  },
  computed: {
    upcomingAppointments() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return this.rv
        .filter((appointment) => {
          const date = new Date(`${appointment.date_rv}T00:00:00`);
          return date >= today;
        })
        .sort(
          (first, second) =>
            new Date(first.date_rv) - new Date(second.date_rv),
        );
    },
  },
  mounted() {
    this.fetchAppointments();
    this.fetchCampaigns();
    this.fetchConseil();
  },
  methods: {
    // Fetch appointments from the backend
    async fetchAppointments() {
      this.appointmentsLoading = true;
      this.appointmentsError = "";
      try {
        const userData = await authService.getUser();
        this.patientName = userData.user?.prenom || "Patiente";
        const patienteId = userData.profil.id;
        const response = await consultationService.getRendezVousByPatiente(
          patienteId
        );
        const appointments = response?.mes_rv;
        this.rv = Array.isArray(appointments)
          ? appointments
          : appointments
            ? [appointments]
            : [];
      } catch (error) {
        if (error.response?.status === 404) {
          this.rv = [];
        } else {
          this.appointmentsError =
            "Impossible de charger vos rendez-vous.";
        }
      } finally {
        this.appointmentsLoading = false;
      }
    },
    // Fetch campaigns from the backend
    async fetchCampaigns() {
      try {
        const response = await campagneService.getCampagnes();
        this.campaigns = response;
      } catch (error) {
        console.error("Erreur lors de la récupération des campagnes:", error);
      }
    },

    // Fetch advice videos from the backend
    async fetchConseil() {
      try {
        const response = await conseilService.getConseils();
        this.adviceVideos = Array.isArray(response)
          ? response
          : response.mes_conseils || [];
      } catch (error) {
        console.error("Erreur lors de la récupération des conseil:", error);
      }
    },
    formatDate(date) {
      const options = { year: "numeric", month: "long", day: "numeric" };
      return new Date(date).toLocaleDateString("fr-FR", options); // Formater la date
    },
  },
};
</script>

<style>
.patient-hero {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
  margin-bottom: 1.5rem;
  padding: clamp(1.5rem, 4vw, 2.5rem);
  border-radius: 22px;
  color: white;
  background: linear-gradient(135deg, #4d25d6, #7b55f3);
  box-shadow: 0 16px 36px rgba(91, 50, 243, 0.22);
}
.patient-hero h1 {
  margin: 0.35rem 0;
  font-size: clamp(1.7rem, 4vw, 2.6rem);
  font-weight: 700;
}
.patient-hero p {
  max-width: 620px;
  color: rgba(255, 255, 255, 0.82);
}
.hero-eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.78rem;
  font-weight: 700;
}
.assistant-callout {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 275px;
  padding: 1rem;
  border-radius: 16px;
  color: #24176b;
  background: white;
  text-decoration: none;
}
.assistant-callout span {
  display: grid;
}
.assistant-callout small {
  color: #6b7280;
}
.assistant-callout b {
  margin-left: auto;
  font-size: 1.4rem;
}
.assistant-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  color: white;
  background: #6932f9;
  font-weight: 700;
}
.appointment-cards,
.campaign-cards,
.advice-videos {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.appointment section,
.campaigns section,
.advice section {
  margin-bottom: 40px;
}

p {
  font-size: 16px;
  color: #555;
}

h2 {
  font-size: 24px;
  margin-bottom: 15px;
}

a {
  text-decoration: none;
  color: #5a3ee8;
}

.dashboard-appointments {
  margin: 0 0 2.5rem;
  padding: clamp(1.1rem, 3vw, 1.75rem);
  border: 1px solid #eceaf2;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 10px 32px rgba(31, 41, 55, 0.07);
}
.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.15rem;
}
.section-header h2 {
  margin: 0.2rem 0 0;
  color: #24176b;
  font-size: clamp(1.35rem, 3vw, 1.7rem);
  font-weight: 700;
}
.section-eyebrow {
  color: #6932f9;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.section-header a {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: #6932f9;
  font-weight: 700;
  white-space: nowrap;
}
.dashboard-appointments .appointment-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 1rem;
}
.appointment-loading,
.appointment-empty {
  display: grid;
  place-items: center;
  gap: 0.55rem;
  min-height: 150px;
  padding: 1.5rem;
  border: 1px dashed #d9d4e7;
  border-radius: 16px;
  color: #737b8c;
  background: #faf9fc;
  text-align: center;
}
.appointment-empty strong {
  color: #4b5563;
}
.appointment-empty p {
  margin: 0;
}
.empty-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  color: #6932f9;
  background: #ede8ff;
  font-size: 1.25rem;
}
.appointment-empty button {
  padding: 0.65rem 1rem;
  border: 0;
  border-radius: 10px;
  color: #ffffff;
  background: #6932f9;
  cursor: pointer;
}
.appointment-empty.error strong {
  color: #b42318;
}
.loader {
  width: 30px;
  height: 30px;
  border: 3px solid #e7e2f3;
  border-top-color: #6932f9;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .patient-hero {
    flex-direction: column;
    align-items: stretch;
  }
  .assistant-callout {
    min-width: 0;
  }
  .section-header {
    align-items: flex-start;
  }
  .dashboard-appointments .appointment-cards {
    grid-template-columns: 1fr;
  }
}
</style>
