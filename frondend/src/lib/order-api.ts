const DEFAULT_ORDER_API_URL =
  "https://adjarapeak-api-production.up.railway.app/api/order";

// Both /api/order and /send acknowledge a submitted enquiry with { msg: "ok" }.
export function requireAcceptedOrder(ok: boolean, payload: unknown, fallback: string) {
  if (payload && typeof payload === "object") {
    const message = "msg" in payload ? payload.msg : undefined;
    if (ok && message === "ok") return;
    if (typeof message === "string" && message.trim() && message !== "ok") {
      throw new Error(message);
    }
    if ("error" in payload && typeof payload.error === "string" && payload.error.trim()) {
      throw new Error(payload.error);
    }
  }
  throw new Error(fallback);
}

export function getOrderApiUrl() {
  const raw =
    (import.meta.env.VITE_ORDER_API_URL as string | undefined) ||
    (import.meta.env.VITE_API_URL as string | undefined);
  if (!raw) return DEFAULT_ORDER_API_URL;
  const trimmed = raw.replace(/\/$/, "");
  if (trimmed.endsWith("/api/order") || trimmed.endsWith("/send")) {
    return trimmed;
  }
  return `${trimmed}/api/order`;
}
