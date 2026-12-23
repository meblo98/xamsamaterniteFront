import apiClient from './api';

export default {
  async getPatientes() {
    try {
      const response = await apiClient.get('/patientes');
      return response.data;
    } catch (error) {
      // console.error('Erreur lors de la récupération des patientes :', error);
      // throw error;
    }
  },
  async getPatiente(id) {
    try {
      const response = await apiClient.get(`/patientes/${id}`);
      return response.data;
    } catch (error) {
      // console.error(`Erreur lors de la récupération de la patiente avec l'id ${id} :`, error);
      // throw error;
    }
  },
  async getPatientesParBadieneGox(id){
    try {
      const response = await apiClient.get(`/patientes-badiene/${id}`)
      return response.data;
    } catch (error) {
         void 0;
      throw error;
    }
  },
  async createPatiente(data) {
    try {
      const response = await apiClient.post('/patientes', data);
      return response;
    } catch (error) {
      void 0;
      throw error;
    }
  },
  async updatePatiente(id, data) {
    try {
      const response = await apiClient.put(`/patientes/${id}`, data);
      return response;
    } catch (error) {
      void 0;
      throw error;
    }
  },
  async deletePatiente(id) {
    try {
      const response = await apiClient.delete(`/patientes/${id}`);
      return response.data;
    } catch (error) {
      // console.error(`Erreur lors de la suppression de la patiente avec l'id ${id} :`, error);
      // throw error;
    }
  }
};
