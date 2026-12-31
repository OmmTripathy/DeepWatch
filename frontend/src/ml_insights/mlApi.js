import api from "../shared/api";

export const getMLSummary = async () => (await api.get("/api/ml/summary")).data;
export const getKMeans = async () => (await api.get("/api/ml/kmeans")).data;
export const getDBSCAN = async () => (await api.get("/api/ml/dbscan")).data;
export const getDredge = async () => (await api.get("/api/ml/dredge")).data;
