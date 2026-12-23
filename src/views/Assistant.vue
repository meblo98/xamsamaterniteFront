<script>
import aiService from "@/services/aiService";
import Layout from "@/components/layouts/Layout.vue";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import {
  faMicrophone,
  faPaperPlane,
  faRotateLeft,
  faShieldHeart,
  faStop,
  faVolumeHigh,
  faVolumeXmark,
} from "@fortawesome/free-solid-svg-icons";

export default {
  name: "Assistant",
  components: {
    Layout,
    FontAwesomeIcon,
  },
  data() {
    return {
      message: "",
      language: "fr",
      aiConsent: false,
      keepHistory: false,
      loading: false,
      error: "",
      listening: false,
      conversationId: "",
      messages: [],
      recognition: null,
      faMicrophone,
      faPaperPlane,
      faRotateLeft,
      faShieldHeart,
      faStop,
      faVolumeHigh,
      faVolumeXmark,
      voiceOutput: true,
      suggestions: [
        "Comment prévenir le paludisme ?",
        "Quels signes d'alerte pendant la grossesse ?",
        "Comment prévenir les maladies ?",
      ],
    };
  },
  created() {
    this.conversationId =
      globalThis.crypto?.randomUUID?.() || String(Date.now());
  },
  mounted() {
    this.keepHistory =
      localStorage.getItem("samasante-ai-history-consent") === "true";
    this.loadHistory();
    this.scrollToLatest();
  },
  watch: {
    keepHistory(value) {
      localStorage.setItem("samasante-ai-history-consent", String(value));
      if (value) {
        this.loadHistory();
      } else {
        localStorage.removeItem("samasante-ai-history");
      }
    },
  },
  methods: {
    async submitMessage() {
      const text = this.message.trim();
      if (!text || this.loading) {
        return;
      }
      if (!this.aiConsent) {
        this.error =
          "Veuillez accepter le traitement de la demande par l'assistant IA pour continuer.";
        return;
      }

      this.error = "";
      this.loading = true;
      this.messages.push({ role: "user", content: text });
      this.message = "";
      this.scrollToLatest();

      try {
        const response = await aiService.chat({
          message: text,
          language: this.language,
          conversation_id: this.conversationId,
          consent: true,
          history: this.messages.slice(-8),
        });
        this.messages.push({
          role: "assistant",
          content: response.data.answer,
          urgency: response.data.urgency,
          sources: response.data.sources || [],
        });
        this.saveHistory();
        if (this.voiceOutput) {
          this.speak(response.data.answer);
        }
      } catch (error) {
        this.error =
          error.response?.data?.error ||
          "Impossible de contacter l'assistant pour le moment.";
      } finally {
        this.loading = false;
        this.scrollToLatest();
      }
    },
    loadHistory() {
      if (!this.keepHistory) {
        return;
      }
      try {
        const history = JSON.parse(
          localStorage.getItem("samasante-ai-history") || "[]",
        );
        if (Array.isArray(history)) {
          this.messages = history;
        }
      } catch {
        this.messages = [];
      }
    },
    saveHistory() {
      if (this.keepHistory) {
        localStorage.setItem(
          "samasante-ai-history",
          JSON.stringify(this.messages),
        );
      }
    },
    toggleVoice() {
      if (this.listening) {
        this.recognition?.stop();
        return;
      }

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        this.error =
          "La reconnaissance vocale n'est pas disponible sur ce navigateur.";
        return;
      }

      const recognitionLanguage = {
        fr: "fr-FR",
        wo: "wo-SN",
      }[this.language];
      if (!recognitionLanguage) {
        this.error =
          "La saisie vocale n'est pas encore disponible pour cette langue.";
        return;
      }

      this.error = "";
      const recognition = new SpeechRecognition();
      this.recognition = recognition;
      recognition.lang = recognitionLanguage;
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onstart = () => {
        this.listening = true;
      };
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.trim();
        if (transcript) {
          this.message = transcript;
          this.submitMessage();
        }
      };
      recognition.onerror = () => {
        this.error = "La reconnaissance vocale a échoué. Réessayez.";
      };
      recognition.onend = () => {
        this.listening = false;
      };
      recognition.start();
    },
    speak(text) {
      if (!("speechSynthesis" in window)) {
        return;
      }
      if (this.language !== "fr") {
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "fr-FR";
      window.speechSynthesis.speak(utterance);
    },
    useSuggestion(text) {
      this.message = text;
      this.submitMessage();
    },
    clearConversation() {
      if (!window.confirm("Effacer la conversation actuelle ?")) {
        return;
      }
      this.messages = [];
      this.error = "";
      localStorage.removeItem("samasante-ai-history");
      this.conversationId =
        globalThis.crypto?.randomUUID?.() || String(Date.now());
      window.speechSynthesis?.cancel();
    },
    scrollToLatest() {
      this.$nextTick(() => {
        const container = this.$refs.messages;
        if (container) {
          container.scrollTop = container.scrollHeight;
        }
      });
    },
  },
};
</script>

<template>
  <Layout>
    <main class="assistant-page">
      <section class="assistant-card">
        <header class="assistant-header">
          <div class="assistant-avatar">
            <font-awesome-icon :icon="faShieldHeart" />
          </div>
          <div>
            <h1>SamaSanté AI</h1>
            <span><i></i> Assistant disponible</span>
          </div>
          <select v-model="language" aria-label="Langue de l'assistant">
            <option value="fr">FR</option>
            <option value="wo">WO</option>
            <option value="pulaar">Pulaar</option>
            <option value="serere">Sérère</option>
            <option value="diola">Diola</option>
            <option value="mandingue">Mandingue</option>
          </select>
          <button
            type="button"
            class="header-icon-button"
            :aria-label="voiceOutput ? 'Désactiver la voix' : 'Activer la voix'"
            @click="voiceOutput = !voiceOutput"
          >
            <font-awesome-icon
              :icon="voiceOutput ? faVolumeHigh : faVolumeXmark"
            />
          </button>
          <button
            type="button"
            class="header-icon-button"
            aria-label="Effacer la conversation"
            @click="clearConversation"
          >
            <font-awesome-icon :icon="faRotateLeft" />
          </button>
        </header>

        <div ref="messages" class="messages" aria-live="polite">
          <div v-if="messages.length === 0" class="welcome">
            <strong>Bonjour !</strong>
            <p>
              Posez une question sanitaire ou utilisez le bouton micro.
              L'assistant ne remplace pas un professionnel de santé.
            </p>
            <div class="suggestions">
              <button
                v-for="suggestion in suggestions"
                :key="suggestion"
                type="button"
                @click="useSuggestion(suggestion)"
              >
                {{ suggestion }}
              </button>
            </div>
          </div>

          <article
            v-for="(item, index) in messages"
            :key="index"
            :class="['message', item.role]"
          >
            <p>{{ item.content }}</p>
            <small v-if="item.urgency === 'urgent'">
              Situation potentiellement urgente : appelez les urgences.
            </small>
            <small v-if="item.sources?.length">
              Sources : {{ item.sources.join(", ") }}
            </small>
          </article>

          <article v-if="loading" class="message assistant typing">
            <span></span><span></span><span></span>
          </article>
        </div>

        <div class="assistant-footer">
          <label class="consent">
            <input v-model="aiConsent" type="checkbox" />
            <span>J’accepte le traitement de ma demande par l’assistant IA</span>
          </label>
          <label class="consent">
            <input v-model="keepHistory" type="checkbox" />
            <span>Enregistrer l’historique sur cet appareil (facultatif)</span>
          </label>

          <p v-if="error" class="error">{{ error }}</p>

          <form class="composer" @submit.prevent="submitMessage">
            <input
              v-model="message"
              type="text"
              maxlength="2000"
              placeholder="Écrire un message..."
              :disabled="loading"
              @keydown.enter.prevent="submitMessage"
            />

            <button
              v-if="message.trim()"
              type="submit"
              class="send-button"
              aria-label="Envoyer"
              :disabled="loading || !aiConsent"
            >
              <font-awesome-icon :icon="faPaperPlane" />
            </button>
            <button
              v-else
              type="button"
              :class="['voice-button', { listening }]"
              aria-label="Parler à l'assistant"
              :disabled="loading || !aiConsent"
              @click="toggleVoice"
            >
              <font-awesome-icon :icon="listening ? faStop : faMicrophone" />
            </button>
          </form>
        </div>
      </section>
    </main>
  </Layout>
</template>

<style scoped>
.assistant-page {
  min-height: calc(100vh - 110px);
  padding: 0.5rem;
}
.assistant-card {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  max-width: 820px;
  height: calc(100vh - 145px);
  min-height: 540px;
  margin: auto;
  overflow: hidden;
  border: 1px solid #eceaf2;
  border-radius: 22px;
  background: #f7f8fc;
  box-shadow: 0 14px 42px rgba(31, 41, 55, 0.1);
}
.assistant-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.9rem 1rem;
  border-bottom: 1px solid #eceaf2;
  background: #ffffff;
}
.assistant-avatar {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  flex: 0 0 auto;
  border-radius: 50%;
  color: #ffffff;
  background: #6932f9;
  font-size: 1.15rem;
}
.assistant-header > div:nth-child(2) {
  display: grid;
  flex: 1;
  min-width: 0;
}
.assistant-header h1 {
  margin: 0;
  color: #24176b;
  font-size: 1.05rem;
  font-weight: 700;
}
.assistant-header span {
  color: #737b8c;
  font-size: 0.75rem;
}
.assistant-header span i {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 0.25rem;
  border-radius: 50%;
  background: #13a36f;
}
.assistant-header select {
  max-width: 92px;
  padding: 0.45rem 0.55rem;
  border: 1px solid #dedbe8;
  border-radius: 10px;
  color: #4b5563;
  background: #faf9fc;
  font-size: 0.78rem;
}
.header-icon-button {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  border: 1px solid #dedbe8;
  border-radius: 11px;
  color: #6932f9;
  background: #faf9fc;
  cursor: pointer;
}
.header-icon-button:hover {
  background: #ede8ff;
}
.messages {
  overflow-y: auto;
  padding: 1.25rem;
  scroll-behavior: smooth;
  background:
    radial-gradient(circle at 20% 20%, rgba(105, 50, 249, 0.06), transparent 28%),
    #f7f8fc;
}
.welcome {
  max-width: 430px;
  margin: 1.25rem auto;
  padding: 1.1rem;
  border-radius: 14px;
  color: #4b5563;
  background: #ffffff;
  box-shadow: 0 7px 22px rgba(31, 41, 55, 0.07);
  text-align: center;
}
.welcome strong {
  color: #24176b;
}
.welcome p {
  margin: 0.35rem 0 0;
  font-size: 0.88rem;
}
.suggestions {
  display: grid;
  gap: 0.45rem;
  margin-top: 0.85rem;
}
.suggestions button {
  padding: 0.65rem 0.75rem;
  border: 1px solid #dedbe8;
  border-radius: 10px;
  color: #5425df;
  background: #faf9fc;
  cursor: pointer;
  text-align: left;
}
.suggestions button:hover {
  border-color: #6932f9;
  background: #ede8ff;
}
.message {
  width: fit-content;
  max-width: min(78%, 560px);
  margin-bottom: 0.75rem;
  padding: 0.75rem 0.9rem;
  border-radius: 14px 14px 14px 4px;
  color: #4b5563;
  background: #ffffff;
  box-shadow: 0 4px 14px rgba(31, 41, 55, 0.07);
}
.message p {
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.45;
}
.message small {
  display: block;
  margin-top: 0.45rem;
  color: #7a8192;
  font-size: 0.72rem;
}
.message.user {
  margin-left: auto;
  border-radius: 14px 14px 4px 14px;
  color: #ffffff;
  background: #6932f9;
}
.message.user small {
  color: rgba(255, 255, 255, 0.78);
}
.typing {
  display: flex;
  align-items: center;
  gap: 0.28rem;
  min-height: 42px;
}
.typing span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #8d94a5;
  animation: typing 1s infinite ease-in-out;
}
.typing span:nth-child(2) {
  animation-delay: 0.15s;
}
.typing span:nth-child(3) {
  animation-delay: 0.3s;
}
@keyframes typing {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}
.assistant-footer {
  padding: 0.75rem 1rem 1rem;
  border-top: 1px solid #eceaf2;
  background: #ffffff;
}
.consent {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin-bottom: 0.55rem;
  color: #737b8c;
  font-size: 0.73rem;
}
.consent input {
  accent-color: #6932f9;
}
.error {
  margin: 0 0 0.55rem;
  color: #b42318;
  font-size: 0.78rem;
}
.composer {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}
.composer input {
  width: 100%;
  min-width: 0;
  padding: 0.85rem 1rem;
  border: 1px solid #dedbe8;
  border-radius: 999px;
  outline: none;
  background: #faf9fc;
}
.composer input:focus {
  border-color: #6932f9;
  box-shadow: 0 0 0 3px rgba(105, 50, 249, 0.12);
}
.composer button {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  flex: 0 0 auto;
  border: 0;
  border-radius: 50%;
  color: #ffffff;
  background: #6932f9;
  cursor: pointer;
  box-shadow: 0 7px 18px rgba(105, 50, 249, 0.28);
}
.composer button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
.composer .voice-button.listening {
  background: #b42318;
  animation: pulse 1.2s infinite;
}
@keyframes pulse {
  50% {
    box-shadow: 0 0 0 9px rgba(180, 35, 24, 0.12);
  }
}
@media (max-width: 600px) {
  .assistant-page {
    padding: 0;
  }
  .assistant-card {
    height: calc(100vh - 155px);
    min-height: 470px;
    border-radius: 16px;
  }
  .messages {
    padding: 1rem 0.75rem;
  }
  .message {
    max-width: 86%;
  }
  .assistant-footer {
    padding: 0.65rem 0.75rem 0.8rem;
  }
  .assistant-header select {
    max-width: 70px;
  }
}
</style>
