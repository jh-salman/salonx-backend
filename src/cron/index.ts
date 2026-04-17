import { registerDialRefreshViews } from "./dial.refresh-views.js";
import { registerEmpirePayrollCheck } from "./empire.payroll-check.js";
import { registerEmpirePeriodOpen } from "./empire.period-open.js";
import { registerSessionsCleanup } from "./sessions.cleanup.js";
import { registerSkinzRefreshCheck } from "./skinz.refresh-check.js";
import { registerSmsReminders } from "./sms.reminders.js";

/** Register cron jobs — currently no-op registrars until `node-cron` is wired. */
export function startCrons(): void {
  registerSessionsCleanup();
  registerSmsReminders();
  registerEmpirePayrollCheck();
  registerEmpirePeriodOpen();
  registerSkinzRefreshCheck();
  registerDialRefreshViews();
}
