import { Resend } from "resend";
import { env } from "../config/env.js";
import { monitoringLog } from "./monitoring-log.js";

export type OrgInviteEmailInput = {
  id: string;
  email: string;
  role: string;
  organization: { name: string; slug: string };
  inviter: { user?: { name?: string | null; email?: string | null } | null };
};

/** HTTPS page that opens the app (uses `BETTER_AUTH_URL` — must be publicly reachable in production). */
export function getInviteAcceptUrl(invitationId: string): string {
  const base = env.BETTER_AUTH_URL.replace(/\/$/, "");
  return `${base}/invite/accept?invitationId=${encodeURIComponent(invitationId)}`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildInviteCopy(
  data: OrgInviteEmailInput,
  acceptUrl: string,
): { text: string; html: string } {
  const inviterName =
    data.inviter?.user?.name?.trim() ||
    data.inviter?.user?.email?.trim() ||
    "A teammate";
  const text = [
    `${inviterName} invited you to join "${data.organization.name}" on SalonX.`,
    `Role: ${data.role}.`,
    "",
    "Accept (tap or paste into your browser):",
    acceptUrl,
    "",
    "Or open the SalonX app, sign in with this email, then Settings → Team → Invites for you → Accept.",
    "",
    `Invitation ID: ${data.id}`,
  ].join("\n");
  const html = `
<!DOCTYPE html>
<html>
<body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111;max-width:560px;margin:0 auto;padding:24px">
  <p><strong>${escapeHtml(inviterName)}</strong> invited you to join <strong>${escapeHtml(data.organization.name)}</strong> on SalonX.</p>
  <p>Role: <strong>${escapeHtml(data.role)}</strong>.</p>
  <p style="margin:24px 0">
    <a href="${escapeHtml(acceptUrl)}" style="display:inline-block;background:#111;color:#fff;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:600">Accept invitation</a>
  </p>
  <p style="font-size:14px;color:#444">If the button doesn’t work, copy this link into your browser:<br/>
  <span style="word-break:break-all;color:#06c">${escapeHtml(acceptUrl)}</span></p>
  <hr style="border:none;border-top:1px solid #eee;margin:24px 0" />
  <p style="font-size:14px;color:#666">Or open the app, sign in with <strong>${escapeHtml(data.email)}</strong>, then <strong>Settings → Team → Invites for you → Accept</strong>.</p>
  <p style="font-size:12px;color:#999">Invitation ID: ${escapeHtml(data.id)}</p>
</body>
</html>`.trim();
  return { text, html };
}

/**
 * Sends organization invite via Resend when `RESEND_API_KEY` is set.
 * Includes HTTPS accept link (`/invite/accept`) that deep-links into the app.
 */
export async function sendOrganizationInvitationEmail(
  data: OrgInviteEmailInput,
): Promise<void> {
  const acceptUrl = getInviteAcceptUrl(data.id);
  const { text, html } = buildInviteCopy(data, acceptUrl);
  const subject = `You're invited to ${data.organization.name} (SalonX)`;

  const apiKey = env.RESEND_API_KEY;
  if (apiKey) {
    const from =
      env.INVITE_EMAIL_FROM?.trim() || "SalonX <onboarding@resend.dev>";
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from,
      to: data.email,
      subject,
      text,
      html,
    });
    if (result.error) {
      console.error(
        "[auth:org-invite] Resend rejected:",
        result.error.name,
        result.error.message,
        "| from=",
        from,
        "| to=",
        data.email,
      );
      monitoringLog("resend_invite_email_failed", {
        resendError: result.error.name,
        message: result.error.message,
        to: data.email,
        invitationId: data.id,
      });
      return;
    }
    console.log(
      "[auth:org-invite] Email queued via Resend",
      "id=",
      result.data?.id,
      "to=",
      data.email,
    );
    return;
  }

  if (env.NODE_ENV === "development") {
    console.log(
      `\n[auth:org-invite] Email not sent (set RESEND_API_KEY). inviteId=${data.id} to=${data.email}`,
    );
    console.log("Accept URL:", acceptUrl);
    console.log("--- copy for invitee ---\n" + text + "\n---\n");
    return;
  }

  console.warn(
    `[auth:org-invite] RESEND_API_KEY missing — invitation ${data.id} for ${data.email} was not emailed.`,
  );
  if (env.NODE_ENV === "production") {
    monitoringLog("resend_invite_skipped_no_api_key", {
      invitationId: data.id,
      to: data.email,
    });
  }
}
