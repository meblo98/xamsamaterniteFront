<script>
export default {
  name: "Modal",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "",
    },
    size: {
      type: String,
      default: "medium",
    },
  },
  emits: ["update:modelValue", "close"],
  watch: {
    modelValue(value) {
      document.body.classList.toggle("modal-open", value);
      if (value) {
        this.$nextTick(() => this.$refs.closeButton?.focus());
      }
    },
  },
  mounted() {
    document.addEventListener("keydown", this.handleKeydown);
  },
  beforeUnmount() {
    document.removeEventListener("keydown", this.handleKeydown);
    document.body.classList.remove("modal-open");
  },
  methods: {
    close() {
      this.$emit("update:modelValue", false);
      this.$emit("close");
    },
    handleKeydown(event) {
      if (event.key === "Escape" && this.modelValue) {
        this.close();
      }
    },
  },
};
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="app-modal-overlay"
      @mousedown.self="close"
    >
      <section
        class="app-modal"
        :class="`app-modal-${size}`"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <header class="app-modal-header">
          <div>
            <span class="app-modal-eyebrow">Gestion</span>
            <h2>{{ title }}</h2>
          </div>
          <button
            ref="closeButton"
            type="button"
            class="app-modal-close"
            aria-label="Fermer"
            @click="close"
          >
            ×
          </button>
        </header>

        <div class="app-modal-body">
          <slot></slot>
        </div>

        <footer v-if="$slots.footer" class="app-modal-footer">
          <slot name="footer"></slot>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.app-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: grid;
  place-items: center;
  padding: 1.25rem;
  background: rgba(18, 22, 35, 0.62);
  backdrop-filter: blur(5px);
}
.app-modal {
  width: 100%;
  max-height: calc(100vh - 2.5rem);
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.45);
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 24px 70px rgba(15, 23, 42, 0.28);
}
.app-modal-medium {
  max-width: 680px;
}
.app-modal-large {
  max-width: 980px;
}
.app-modal-small {
  max-width: 460px;
}
.app-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #eceaf2;
}
.app-modal-eyebrow {
  color: #6932f9;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.app-modal-header h2 {
  margin: 0.2rem 0 0;
  color: #24176b;
  font-size: 1.35rem;
  font-weight: 700;
}
.app-modal-close {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 50%;
  color: #5f6677;
  background: #f3f1f8;
  font-size: 1.55rem;
  line-height: 1;
  cursor: pointer;
}
.app-modal-close:hover {
  color: #6932f9;
  background: #ede8ff;
}
.app-modal-body {
  max-height: calc(100vh - 11rem);
  overflow-y: auto;
  padding: 1.5rem;
}
.app-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #eceaf2;
  background: #faf9fc;
}
@media (max-width: 600px) {
  .app-modal-overlay {
    align-items: end;
    padding: 0;
  }
  .app-modal {
    max-height: 92vh;
    border-radius: 22px 22px 0 0;
  }
  .app-modal-body {
    max-height: calc(92vh - 8rem);
  }
}
</style>
