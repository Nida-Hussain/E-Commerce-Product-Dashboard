import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const authApi = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
};

export const productApi = {
  getAll: (params) => api.get("/products", { params }),
  getOne: (id) => api.get(`/products/${id}`),
  create: (data) =>
    api.post("/products", data, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id, data) =>
    api.put(`/products/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } }),
  delete: (id) => api.delete(`/products/${id}`),
  bulkDelete: (ids) => api.delete("/products/bulk", { data: { ids } }),
  getStats: () => api.get("/products/stats"),
  getCategories: () => api.get("/products/categories"),
};

export default api;
