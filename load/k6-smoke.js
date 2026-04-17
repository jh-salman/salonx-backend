/**
 * k6 smoke + light load — no auth.
 *
 * Install: https://k6.io/docs/get-started/installation/
 * Run:
 *   BASE_URL=http://localhost:4000 k6 run load/k6-smoke.js
 *
 * Heavier run:
 *   BASE_URL=http://localhost:4000 k6 run --vus 50 --duration 60s load/k6-smoke.js
 */
import http from "k6/http";
import { check, sleep } from "k6";
import { Trend, Rate } from "k6/metrics";

const errorRate = new Rate("errors");
const healthDuration = new Trend("health_duration");

const baseUrl = __ENV.BASE_URL || "http://localhost:4000";

export const options = {
  stages: [
    { duration: "10s", target: 10 },
    { duration: "30s", target: 10 },
    { duration: "10s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500"],
    errors: ["rate<0.01"],
  },
};

export default function () {
  const res = http.get(`${baseUrl.replace(/\/$/, "")}/health`);
  healthDuration.add(res.timings.duration);
  const ok = check(res, {
    "status 200": (r) => r.status === 200,
  });
  errorRate.add(!ok);
  sleep(0.3);
}
