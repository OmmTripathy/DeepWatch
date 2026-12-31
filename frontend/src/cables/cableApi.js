import api from "../shared/api";

export const getCables = async () => (await api.get("/api/cables")).data;
export const getCable = async (id) => (await api.get(`/api/cables/${encodeURIComponent(id)}`)).data;
export const getExposure = async (id) => (await api.get(`/api/cables/${encodeURIComponent(id)}/exposure`)).data;
