import axios from "axios";

const api = axios.create({
  baseURL: "",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

export function getErrorMessage(err: unknown, fallback = "Request failed"): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return "Backend unavailable. Start the API server and refresh.";
    }
    const msg = (err.response.data as { message?: string } | undefined)?.message;
    if (msg) return msg;
  }
  return err instanceof Error ? err.message : fallback;
}

export default api;
