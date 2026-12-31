import api from "../shared/api";

export const getSummary = async () => (await api.get("/api/dashboard/summary")).data;
export const getMonthly = async () => (await api.get("/api/dashboard/monthly")).data;
export const getGear = async () => (await api.get("/api/dashboard/gear")).data;
