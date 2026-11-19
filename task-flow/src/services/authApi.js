import axios from "axios";

// Relative by default: the Vite dev proxy forwards /api to Express.
// Set VITE_API_BASE_URL to a full origin to bypass the proxy.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const authHttp = axios.create({
  baseURL: `${API_BASE_URL}/api/v1/users`,
  headers: {
    "Content-Type": "application/json",
  },
});

export const userApi = {
  // POST /api/v1/users/register
  register: (userData) => authHttp.post("/register", userData),

  // POST /api/v1/users/login
  // The backend accepts a username OR an email in `username`; the login form
  // sends its single "username or email" field there.
  login: (credentials) => authHttp.post("/login", credentials),
};

export default userApi;

// NOTE: token storage and the Authorization header are intentionally NOT here —
// that part is wired manually. See src/auth/authStatus.js.
