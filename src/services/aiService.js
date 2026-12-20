import apiClient from "./api";

export default {
  chat(payload) {
    return apiClient.post("/ai/chat", payload);
  },
};
