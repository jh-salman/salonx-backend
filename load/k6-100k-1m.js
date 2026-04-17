/**
 * ~100,000 HTTP GETs in 60s against /health/live (no DB).
 * rate = ceil(100000/60) ≈ 1667 req/s for 60s → 100,020 iterations.
 */
import http from "k6/http";
import { check } from "k6";

const base = (__ENV.BASE_URL || "http://127.0.0.1:4000").replace(/\/$/, "");

export const options = {
  scenarios: {
    burst: {
      executor: "constant-arrival-rate",
      rate: 1667,
      timeUnit: "1s",
      duration: "60s",
      preAllocatedVUs: 2000,
      maxVUs: 4000,
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.5"],
  },
};

export default function () {
  const res = http.get(`${base}/health/live`);
  check(res, { "200": (r) => r.status === 200 });
}
