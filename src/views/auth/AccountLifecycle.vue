<template>
  <section class="account-lifecycle container py-5">
    <div class="card mx-auto p-4 p-md-5">
      <h1 class="h3 mb-4">{{ title }}</h1>
      <p v-if="message" class="alert alert-info" role="status">{{ message }}</p>
      <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>

      <form v-if="!message || mode === 'forgot'" @submit.prevent="submit">
        <label v-if="mode === 'forgot' || mode === 'reset'" class="form-label" for="email">
          Adresse courriel
        </label>
        <input
          v-if="mode === 'forgot' || mode === 'reset'"
          id="email"
          v-model.trim="email"
          class="form-control mb-3"
          type="email"
          autocomplete="email"
          required
        />

        <label v-if="mode !== 'forgot'" class="form-label" for="password">Nouveau mot de passe</label>
        <input
          v-if="mode !== 'forgot'"
          id="password"
          v-model="password"
          class="form-control mb-3"
          type="password"
          minlength="12"
          autocomplete="new-password"
          required
        />

        <label v-if="mode !== 'forgot'" class="form-label" for="password-confirmation">Confirmer le mot de passe</label>
        <input
          v-if="mode !== 'forgot'"
          id="password-confirmation"
          v-model="passwordConfirmation"
          class="form-control mb-3"
          type="password"
          minlength="12"
          autocomplete="new-password"
          required
        />

        <button class="btn btn-primary" type="submit" :disabled="loading">
          {{ loading ? 'Patientez…' : actionLabel }}
        </button>
      </form>

      <router-link class="d-inline-block mt-4" to="/">Retour à la connexion</router-link>
    </div>
  </section>
</template>

<script>
import authService from '@/services/authService';

export default {
  name: 'AccountLifecycle',
  props: {
    mode: {
      type: String,
      required: true,
      validator: (value) => ['activate', 'forgot', 'reset'].includes(value),
    },
  },
  data() {
    return {
      token: this.$route.query.token || '',
      email: this.$route.query.email || '',
      password: '',
      passwordConfirmation: '',
      message: '',
      error: '',
      loading: false,
    };
  },
  computed: {
    title() {
      return {
        activate: 'Activer votre compte professionnel',
        forgot: 'Réinitialiser votre mot de passe',
        reset: 'Choisir un nouveau mot de passe',
      }[this.mode];
    },
    actionLabel() {
      return {
        activate: 'Activer le compte',
        forgot: 'Envoyer le lien',
        reset: 'Réinitialiser le mot de passe',
      }[this.mode];
    },
  },
  methods: {
    async submit() {
      this.loading = true;
      this.message = '';
      this.error = '';

      try {
        if (this.mode === 'forgot') {
          const response = await authService.requestPasswordReset(this.email);
          this.message = response.data.message;
        } else {
          if (!this.token) {
            this.error = 'Le lien est incomplet. Demandez une nouvelle invitation ou réinitialisation.';
            return;
          }
          const payload = {
            token: this.token,
            password: this.password,
            password_confirmation: this.passwordConfirmation,
          };
          const response = this.mode === 'activate'
            ? await authService.acceptInvitation(payload)
            : await authService.resetPassword({ ...payload, email: this.email });
          this.message = response.data.message;
        }
      } catch (requestError) {
        this.error = requestError?.response?.data?.message
          || 'La demande n’a pas abouti. Vérifiez le lien et réessayez.';
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.account-lifecycle .card {
  max-width: 34rem;
}
</style>
