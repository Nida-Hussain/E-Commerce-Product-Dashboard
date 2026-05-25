import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Auth
export const authApi = {
  login: (data: { email: string; password: string }) => api.post("/auth/login", data),
  register: (data: { name: string; email: string; password: string }) => api.post("/auth/register", data),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
};

// Products
export const productApi = {
  getAll: (params?: Record<string, string>) => api.get("/products", { params }),
  getOne: (id: string) => api.get(`/products/${id}`),
  create: (data: FormData) =>
    api.post("/products", data, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id: string, data: FormData) =>
    api.put(`/products/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } }),
  delete: (id: string) => api.delete(`/products/${id}`),
  bulkDelete: (ids: string[]) => api.delete("/products/bulk", { data: { ids } }),
  getStats: () => api.get("/products/stats"),
  getCategories: () => api.get("/products/categories"),
};

export default api;
