import { Router } from "express";
import { env } from "../../config/env.js";
import { EXPO_APP_URL_SCHEME } from "../../config/invite-app-scheme.js";

/**
 * Public page for invite emails: HTTPS link works in Gmail; page offers deep link + copy ID.
 */
export function invitePublicRoutes(): Router {
  const router = Router();

  router.get("/invite/accept", (req, res) => {
    const raw = req.query.invitationId;
    const invitationId = typeof raw === "string" ? raw.trim() : "";
    if (!invitationId) {
      res.status(400).type("text/plain").send("Missing invitationId query parameter.");
      return;
    }

    const scheme = env.INVITE_APP_SCHEME ?? EXPO_APP_URL_SCHEME;
    const deepLink = `${scheme}://invite?invitationId=${encodeURIComponent(invitationId)}`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SalonX — Team invite</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0a0a0a; color: #eee; margin: 0; padding: 24px; line-height: 1.5; }
    .card { max-width: 420px; margin: 40px auto; padding: 24px; border-radius: 12px; background: #1a1a1a; border: 1px solid #333; }
    a.btn { display: inline-block; margin-top: 16px; padding: 14px 20px; background: #e91e8c; color: #fff; text-decoration: none; border-radius: 10px; font-weight: 600; }
    a.btn:hover { opacity: 0.92; }
    .muted { color: #888; font-size: 14px; margin-top: 20px; }
    code { background: #222; padding: 2px 8px; border-radius: 6px; font-size: 13px; word-break: break-all; }
  </style>
</head>
<body>
  <div class="card">
    <h1 style="margin:0 0 8px;font-size:20px;">You’re invited to SalonX</h1>
    <p style="margin:0;color:#bbb;">Open the app with the button below, or sign in on your phone and accept under <strong>Settings → Team → Invites for you</strong>.</p>
    <a class="btn" href="${deepLink.replace(/"/g, "&quot;")}">Open SalonX app</a>
    <p class="muted">If the button doesn’t open the app, copy your invitation ID:</p>
    <p><code>${escapeHtml(invitationId)}</code></p>
  </div>
</body>
</html>`;
    res.status(200).type("text/html; charset=utf-8").send(html);
  });

  return router;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
