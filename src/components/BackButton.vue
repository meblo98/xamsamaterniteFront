<template>
  <div class="back-button-wrapper">
    <button
      type="button"
      class="back-button"
      aria-label="Revenir à la page précédente"
      @click="goBack"
    >
      <font-awesome-icon :icon="faArrowLeft" />
      <span>Retour</span>
    </button>
  </div>
  </template>
  
  <script>
  import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
  import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

  export default {
    components: {
      FontAwesomeIcon,
    },
    props: {
      fallback: {
        type: String,
        default: "",
      },
    },
    data() {
      return {
        faArrowLeft,
      };
    },
    methods: {
      goBack() {
        if (window.history.state?.back) {
          this.$router.back();
          return;
        }

        const roleFallbacks = {
          admin: "/dashboard-admin",
          patiente: "/dashboard-patiente",
          "sage-femme": "/dashboard-sage-femme",
          "badiene-gox": "/dashboard-badiene-gox",
        };
        const fallback =
          this.fallback ||
          roleFallbacks[localStorage.getItem("role")] ||
          "/";

        this.$router.push(fallback);
      },
    },
  };
  </script>
  
<style scoped>
.back-button-wrapper {
  position: sticky;
  top: 104px;
  z-index: 8;
  width: fit-content;
  margin-bottom: 1rem;
}
.back-button {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.72rem 1rem;
  border: 1px solid #ded8f3;
  border-radius: 12px;
  color: #5425df;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 7px 22px rgba(31, 41, 55, 0.09);
  font-weight: 700;
  cursor: pointer;
  backdrop-filter: blur(10px);
  transition: 0.2s ease;
}
.back-button:hover {
  border-color: #6932f9;
  color: #ffffff;
  background: #6932f9;
  transform: translateX(-2px);
}
.back-button:focus-visible {
  outline: 3px solid rgba(105, 50, 249, 0.25);
  outline-offset: 2px;
}
@media (max-width: 768px) {
  .back-button-wrapper {
    top: 76px;
  }
  .back-button {
    min-width: 44px;
    min-height: 44px;
    justify-content: center;
  }
  .back-button span {
    display: none;
  }
}
</style>