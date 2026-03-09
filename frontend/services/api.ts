import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  register: (data: { email: string; password: string; name: string; timezone?: string }) =>
    api.post("/auth/register", data),
  login: (data: { email: string; password: string }) =>
    api.post<{ access_token: string }>("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
};

// Tasks
export const tasksApi = {
  list: (status?: string) => api.get("/tasks", { params: { status } }),
  create: (data: unknown) => api.post("/tasks", data),
  update: (id: string, data: unknown) => api.put(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
  startTimer: (task_id: string) => api.post("/tasks/timer/start", { task_id }),
  stopTimer: (task_id: string) => api.post("/tasks/timer/stop", { task_id }),
};

// Habits
export const habitsApi = {
  list: () => api.get("/habits"),
  create: (data: unknown) => api.post("/habits", data),
  check: (id: string, data: unknown) => api.post(`/habits/${id}/check`, data),
};

// Goals
export const goalsApi = {
  list: () => api.get("/goals"),
  create: (data: unknown) => api.post("/goals", data),
  update: (id: string, data: unknown) => api.put(`/goals/${id}`, data),
};

// Journal
export const journalApi = {
  list: () => api.get("/journal"),
  create: (data: unknown) => api.post("/journal", data),
  prompts: (category?: string) => api.get("/journal/prompts", { params: { category } }),
  dailyPrompt: () => api.get("/journal/prompts/daily"),
};

// Calendar
export const calendarApi = {
  events: (start?: string, end?: string) =>
    api.get("/calendar/events", { params: { start, end } }),
  create: (data: unknown) => api.post("/calendar/events", data),
};

// Dashboard
export const dashboardApi = {
  get: () => api.get("/dashboard"),
};
