<template>
  <article :class="['appointment-card', { past }]">
    <div class="appointment-icon">
      <font-awesome-icon :icon="faCalendarDays" />
    </div>
    <div class="appointment-info">
      <span :class="['appointment-status', { past }]">{{ status }}</span>
      <h3>{{ type }}</h3>
      <p>
        <font-awesome-icon :icon="faClock" />
        {{ date }}
      </p>
    </div>
  </article>
</template>

<script>
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import {
  faCalendarDays,
  faClock,
} from "@fortawesome/free-solid-svg-icons";

export default {
  name: "AppointmentCard",
  components: {
    FontAwesomeIcon,
  },
  props: {
    date: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      default: "À venir",
    },
    past: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      faCalendarDays,
      faClock,
    };
  },
};
</script>

<style scoped>
.appointment-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 132px;
  padding: 1.25rem;
  border: 1px solid #eceaf2;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 9px 28px rgba(31, 41, 55, 0.07);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.appointment-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 34px rgba(31, 41, 55, 0.11);
}
.appointment-card.past {
  opacity: 0.78;
}
.appointment-icon {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 58px;
  height: 58px;
  border-radius: 16px;
  color: #6932f9;
  background: #f1edff;
  font-size: 1.35rem;
}
.appointment-card.past .appointment-icon {
  color: #707789;
  background: #f1f2f5;
}
.appointment-info {
  min-width: 0;
}
.appointment-status {
  display: inline-flex;
  padding: 0.25rem 0.55rem;
  border-radius: 999px;
  color: #087a55;
  background: #e9f8f2;
  font-size: 0.72rem;
  font-weight: 700;
}
.appointment-status.past {
  color: #626a7a;
  background: #f1f2f5;
}
.appointment-info h3 {
  margin: 0.55rem 0 0.35rem;
  overflow-wrap: anywhere;
  color: #24176b;
  font-size: 1.08rem;
  font-weight: 700;
}
.appointment-info p {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0;
  color: #707789;
  font-size: 0.88rem;
}
@media (max-width: 420px) {
  .appointment-card {
    align-items: flex-start;
    padding: 1rem;
  }
  .appointment-icon {
    width: 48px;
    height: 48px;
  }
}
</style>
