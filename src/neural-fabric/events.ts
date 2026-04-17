/** Event names — single source of truth. See `system/SALON_X_THE_LIVING_SYSTEM.md`. */
export const EVENTS = {
  SESSION_COMPLETE: "session.complete",
  APPOINTMENT_CREATED: "appointment.created",
  CLIENT_UPDATED: "client.updated",
  BADGE_AWARDED: "badge.awarded",
  REFERRAL_ATTENDED: "referral.attended",
  LEVEL_ARRIVAL: "muse.level.arrival",
  POST_PUBLISHED: "ramp.post.published",
  CARE_DELIVERED: "ink.care.delivered",
  PERIOD_CLOSED: "empire.period.closed",
  ALERT_FIRED: "dial.alert.fired",
  AI_QUESTIONS_READY: "ai.questions.ready",
  PULSE_DAILY: "pulse.daily",
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];
