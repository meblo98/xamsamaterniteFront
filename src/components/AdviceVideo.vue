<template>
  <article class="advice-card">
    <div class="advice-media">
      <img
        :src="resolvedImage"
        :alt="title || 'Conseil santé'"
        @error="handleImageError"
      />
      <span>Conseil santé</span>
    </div>

    <div class="advice-content">
      <h3>{{ displayTitle }}</h3>
      <p>{{ displayDescription }}</p>
      <footer>
        <span>
          <font-awesome-icon :icon="faShieldHeart" />
          Information préventive
        </span>
        <font-awesome-icon :icon="faArrowRight" />
      </footer>
    </div>
  </article>
</template>
  
  <script>
  import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
  import fallbackImage from "@/assets/images/campagne.jpg";
  import {
    faArrowRight,
    faShieldHeart,
  } from "@fortawesome/free-solid-svg-icons";

  export default {
    name: 'AdviceVideo',
    components: {
      FontAwesomeIcon,
    },
    props: {
      image: String,
      title: String,
      description: String,
    },
    data() {
      return {
        imageFailed: false,
        faArrowRight,
        faShieldHeart,
      };
    },
    computed: {
      resolvedImage() {
        if (this.imageFailed) {
          return fallbackImage;
        }
        if (!this.image) {
          return fallbackImage;
        }
        if (/^https?:\/\//.test(this.image)) {
          return this.image;
        }
        return `http://127.0.0.1:8000/storage/${this.image.replace(/^\/+/, "")}`;
      },
      displayTitle() {
        if (this.title) {
          return this.title;
        }
        return "Conseil de prévention";
      },
      displayDescription() {
        return (
          this.description ||
          "Information sanitaire à consulter avec prudence."
        );
      },
    },
    methods: {
      handleImageError() {
        this.imageFailed = true;
      },
    },
  };
  </script>
  
<style scoped>
.advice-card {
  overflow: hidden;
  width: 100%;
  max-width: 360px;
  border: 1px solid #eceaf2;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(31, 41, 55, 0.08);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.advice-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 16px 38px rgba(31, 41, 55, 0.13);
}
.advice-media {
  position: relative;
  height: 190px;
  overflow: hidden;
  background: #ede8ff;
}
.advice-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}
.advice-card:hover .advice-media img {
  transform: scale(1.04);
}
.advice-media span {
  position: absolute;
  top: 0.85rem;
  left: 0.85rem;
  padding: 0.38rem 0.65rem;
  border-radius: 999px;
  color: #ffffff;
  background: rgba(36, 23, 107, 0.86);
  font-size: 0.72rem;
  font-weight: 700;
  backdrop-filter: blur(8px);
}
.advice-content {
  padding: 1.15rem;
}
.advice-content h3 {
  margin: 0 0 0.55rem;
  color: #24176b;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.35;
}
.advice-content p {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: #626a7a;
  font-size: 0.91rem;
  line-height: 1.55;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
.advice-content footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 0.85rem;
  border-top: 1px solid #efedf4;
  color: #6932f9;
  font-size: 0.78rem;
  font-weight: 700;
}
.advice-content footer span {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
@media (max-width: 600px) {
  .advice-card {
    max-width: none;
  }
  .advice-media {
    height: 175px;
  }
}
</style>
  