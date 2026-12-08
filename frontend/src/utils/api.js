
const SERVER_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export const API = `${SERVER_URL}/api`;

export const SERVER = SERVER_URL;
