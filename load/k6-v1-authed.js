/**
 * k6 — authenticated /api/v1 examples (optional).
 *
 * Export a real Bearer token and (for tenant routes) salon id:
 *   BASE_URL=http://localhost:4000 \
 *   TOKEN=eyJ... \
 *   SALON_ID=clxxx \
 *   k6 run load/k6-v1-authed.js
 *
 * Without SALON_ID, only /me/salons is hit (no x-salon-id).
 */
import http from "k6/http";
import { check, sleep } from "k6";

const baseUrl = (__ENV.BASE_URL || "http://localhost:4000").replace(/\/$/, "");
const token = __ENV.TOKEN || "";
const salonId = __ENV.SALON_ID || "";

export const options = {
  vus: 5,
  duration: "30s",
  thresholds: {
    http_req_failed: ["rate<0.05"],
    http_req_duration: ["p(95)<2000"],
  },
};

function authHeaders() {
  const h = { Accept: "application/json" };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

export default function () {
  if (!token) {
    console.error("Set TOKEN env var (Bearer value from phone verify).");
    return;
  }

  const me = http.get(`${baseUrl}/api/v1/me/salons`, { headers: authHeaders() });
  check(me, { "me/salons 200": (r) => r.status === 200 });

  if (salonId) {
    const hdrs = {
      ...authHeaders(),
      "Content-Type": "application/json",
      "x-salon-id": salonId,
    };
    const svc = http.get(`${baseUrl}/api/v1/services`, { headers: hdrs });
    check(svc, { "services 200": (r) => r.status === 200 });
  }

  sleep(0.5);
}
