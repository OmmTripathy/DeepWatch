import api from "../shared/api";

export const getCables = async () => (await api.get("/api/map/cables")).data;
export const getHotspots = async () => (await api.get("/api/map/hotspots")).data;
export const getClusters = async (kind) => (await api.get(`/api/map/clusters/${kind}`)).data;
