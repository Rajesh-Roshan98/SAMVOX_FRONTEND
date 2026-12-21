import { apiClient } from "@/services/api/apiClient";
import { API_ENDPOINTS } from "@/constants/apiConstants";

export const contactApi = {
  submit: async (payload) => {
    return await apiClient.post(API_ENDPOINTS.CONTACT.SUBMIT, payload);
  },
};