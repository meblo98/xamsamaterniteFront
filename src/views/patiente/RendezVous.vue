<template>
  <Layout>
    <section class="appointments-page">
      <header class="appointments-header">
        <div>
          <span class="eyebrow">Suivi médical</span>
          <h1>Mes rendez-vous</h1>
          <p>Consultez tous vos rendez-vous et retrouvez les prochaines dates.</p>
        </div>
        <div class="appointments-summary">
          <span>{{ upcomingCount }}</span>
          <small>à venir</small>
        </div>
      </header>

      <div class="appointments-toolbar">
        <div class="filter-tabs" aria-label="Filtrer les rendez-vous">
          <button
            v-for="option in filters"
            :key="option.value"
            type="button"
            :class="{ active: filter === option.value }"
            @click="filter = option.value"
          >
            {{ option.label }}
            <span>{{ option.count }}</span>
          </button>
        </div>
      </div>

      <div v-if="loading" class="appointments-state" aria-live="polite">
        <span class="loader"></span>
        <strong>Chargement des rendez-vous...</strong>
      </div>

      <div v-else-if="error" class="appointments-state error-state" role="alert">
        <font-awesome-icon :icon="faTriangleExclamation" />
        <strong>{{ error }}</strong>
        <button type="button" @click="fetchAppointments">Réessayer</button>
      </div>

      <div v-else-if="filteredAppointments.length" class="appointment-list">
        <AppointmentCard
          v-for="appointment in filteredAppointments"
          :key="appointment.id"
          :date="formatDate(appointment.date_rv)"
          :type="appointment.libelle"
          :status="appointmentStatus(appointment.date_rv)"
          :past="isPast(appointment.date_rv)"
        />
      </div>

      <div v-else class="appointments-state">
        <font-awesome-icon :icon="faCalendarXmark" />
        <strong>Aucun rendez-vous dans cette catégorie.</strong>
        <span>Les rendez-vous ajoutés par votre sage-femme apparaîtront ici.</span>
      </div>
    </section>
  </Layout>
</template>

<script>
import AppointmentCard from "@/components/AppointmentCard.vue";
import Layout from "@/components/layouts/Layout.vue";
import authService from "@/services/authService";
import consultationService from "@/services/consultationService";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import {
  faCalendarXmark,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";

export default {
  components: {
    AppointmentCard,
    Layout,
    FontAwesomeIcon,
  },
  data() {
    return {
      rv: [], // Liste des rendez-vous
      loading: true,
      error: "",
      filter: "upcoming",
      faCalendarXmark,
      faTriangleExclamation,
    };
  },
  computed: {
    today() {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      return date;
    },
    upcomingAppointments() {
      return this.rv.filter((appointment) => !this.isPast(appointment.date_rv));
    },
    pastAppointments() {
      return this.rv.filter((appointment) => this.isPast(appointment.date_rv));
    },
    upcomingCount() {
      return this.upcomingAppointments.length;
    },
    filters() {
      return [
        {
          value: "upcoming",
          label: "À venir",
          count: this.upcomingCount,
        },
        {
          value: "past",
          label: "Passés",
          count: this.pastAppointments.length,
        },
        {
          value: "all",
          label: "Tous",
          count: this.rv.length,
        },
      ];
    },
    filteredAppointments() {
      const appointments =
        this.filter === "past"
          ? this.pastAppointments
          : this.filter === "all"
            ? this.rv
            : this.upcomingAppointments;

      return [...appointments].sort((first, second) => {
        const direction = this.filter === "past" ? -1 : 1;
        return (
          (new Date(first.date_rv) - new Date(second.date_rv)) * direction
        );
      });
    },
  },
  mounted() {
    this.fetchAppointments(); // Charger les rendez-vous à la montée du composant
  },
  methods: {
    async fetchAppointments() {
      try {
        const userData = await authService.getUser();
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
        this.error = "";
      } catch (error) {
        if (error.response?.status === 404) {
          this.rv = [];
          this.error = "";
        } else {
          this.error =
            "Impossible de charger vos rendez-vous pour le moment.";
        }
      } finally {
        this.loading = false;
      }
    },
    // Fonction pour formater la date en français
    formatDate(date) {
      const options = { year: "numeric", month: "long", day: "numeric" };
      return new Date(date).toLocaleDateString("fr-FR", options);
    },
    isPast(date) {
      const appointmentDate = new Date(`${date}T00:00:00`);
      return appointmentDate < this.today;
    },
    appointmentStatus(date) {
      return this.isPast(date) ? "Passé" : "À venir";
    },
  },
};
</script>

<style scoped>
.appointments-page {
  max-width: 1120px;
  margin: 0 auto;
}
.appointments-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: clamp(1.25rem, 4vw, 2.25rem);
  border-radius: 22px;
  color: #ffffff;
  background: linear-gradient(135deg, #4d25d6, #7b55f3);
  box-shadow: 0 16px 36px rgba(91, 50, 243, 0.22);
}
.eyebrow {
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.82;
}
.appointments-header h1 {
  margin: 0.25rem 0;
  font-size: clamp(1.8rem, 4vw, 2.6rem);
  font-weight: 700;
}
.appointments-header p {
  max-width: 620px;
  margin: 0;
  color: rgba(255, 255, 255, 0.82);
}
.appointments-summary {
  display: grid;
  place-items: center;
  min-width: 92px;
  padding: 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.14);
}
.appointments-summary span {
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
}
.appointments-summary small {
  margin-top: 0.25rem;
}
.appointments-toolbar {
  margin: 1.25rem 0;
}
.filter-tabs {
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  padding: 0.35rem;
  border: 1px solid #ebe8f3;
  border-radius: 14px;
  background: #ffffff;
}
.filter-tabs button {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex: 0 0 auto;
  padding: 0.65rem 0.85rem;
  border: 0;
  border-radius: 10px;
  color: #626a7a;
  background: transparent;
  cursor: pointer;
}
.filter-tabs button.active {
  color: #ffffff;
  background: #6932f9;
}
.filter-tabs button span {
  display: grid;
  place-items: center;
  min-width: 22px;
  height: 22px;
  padding: 0 0.35rem;
  border-radius: 999px;
  background: rgba(105, 50, 249, 0.1);
  font-size: 0.75rem;
}
.filter-tabs button.active span {
  color: #6932f9;
  background: #ffffff;
}
.appointment-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 1rem;
}
.appointments-state {
  display: grid;
  justify-items: center;
  gap: 0.55rem;
  min-height: 220px;
  padding: 2.5rem 1rem;
  border: 1px dashed #d9d4e7;
  border-radius: 18px;
  color: #7a8192;
  background: #ffffff;
  text-align: center;
}
.appointments-state > svg {
  color: #a39ab8;
  font-size: 2.2rem;
}
.appointments-state strong {
  color: #4b5563;
}
.appointments-state button {
  padding: 0.65rem 1rem;
  border: 0;
  border-radius: 10px;
  color: #ffffff;
  background: #6932f9;
  cursor: pointer;
}
.error-state > svg {
  color: #b42318;
}
.loader {
  width: 34px;
  height: 34px;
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
@media (max-width: 600px) {
  .appointments-header {
    align-items: flex-start;
    flex-direction: column;
  }
  .appointments-summary {
    width: 100%;
    grid-template-columns: auto auto;
    justify-content: center;
    gap: 0.45rem;
  }
  .appointments-summary small {
    margin-top: 0;
  }
  .filter-tabs {
    width: 100%;
  }
  .appointment-list {
    grid-template-columns: 1fr;
  }
}
</style>
