import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "/api";

export const ACCESS_KEY = "eq_access";
export const REFRESH_KEY = "eq_refresh";

const api = axios.create({ baseURL: API_URL });

let refreshPromise = null;

export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

export function storeTokens({ access, refresh }) {
  if (access) localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const refresh = localStorage.getItem(REFRESH_KEY);
    if (
      error.response &&
      error.response.status === 401 &&
      refresh &&
      !original._retry &&
      !original.url.includes("/auth/login") &&
      !original.url.includes("/auth/refresh")
    ) {
      original._retry = true;
      if (!refreshPromise) {
        refreshPromise = axios
          .post(`${API_URL}/auth/refresh/`, { refresh })
          .then(({ data }) => {
            storeTokens({ access: data.access });
            return data.access;
          })
          .catch((err) => {
            clearTokens();
            window.location.href = "/login";
            throw err;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }
      const access = await refreshPromise;
      original.headers.Authorization = `Bearer ${access}`;
      return api(original);
    }
    return Promise.reject(error);
  }
);

/** Превращает ответ DRF об ошибке в читаемую строку. */
export function errorText(error) {
  const data = error?.response?.data;
  if (!data) return "Не удалось выполнить запрос. Проверьте подключение к серверу.";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  if (Array.isArray(data)) return data.join(" ");
  const parts = [];
  Object.entries(data).forEach(([field, value]) => {
    const text = Array.isArray(value) ? value.join(" ") : String(value);
    parts.push(field === "non_field_errors" ? text : `${field}: ${text}`);
  });
  return parts.join("; ");
}

export default api;
