/**
 * Outbound SMS (e.g. Twilio). Dev OTP is handled in `lib/auth.ts` (console log).
 * Implement here for production transactional SMS.
 */
export async function sendSms(_toE164: string, _body: string): Promise<void> {
  throw new Error("SMS provider not configured — implement src/sms/client.ts");
}
