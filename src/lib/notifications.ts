import { createServiceRoleClient } from "@/lib/supabase/server";

export interface AdminNotificationPayload {
  subject: string;
  heading: string;
  lines: { label: string; value: string }[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Sends an email notification to every admin email in `public.admins` via Resend.
 * Safely no-ops if RESEND_API_KEY or SUPABASE_SERVICE_ROLE_KEY is not configured.
 */
export async function sendAdminNotificationEmail(
  payload: AdminNotificationPayload
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.NOTIFICATION_FROM_EMAIL?.trim() ||
    "S&H Auto Finder <onboarding@resend.dev>";

  const hasServerSecret = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  );

  if (!apiKey || !hasServerSecret) {
    console.info(
      "[notifications] Skipping admin email notification (RESEND_API_KEY or SUPABASE_SECRET_KEY not set)."
    );
    return;
  }

  try {
    const supabase = createServiceRoleClient();
    const { data: admins, error } = await supabase
      .from("admins")
      .select("email");

    if (error || !admins || admins.length === 0) {
      return;
    }

    const recipients = Array.from(
      new Set(admins.map((a) => a.email?.trim().toLowerCase()).filter(Boolean))
    );

    if (recipients.length === 0) return;

    const rowsHtml = payload.lines
      .map(
        (line) =>
          `<tr>
            <td style="padding:8px 12px;font-weight:600;color:#0A0A0A;border-bottom:1px solid #E2E2E2;white-space:nowrap;">${escapeHtml(
              line.label
            )}</td>
            <td style="padding:8px 12px;color:#525252;border-bottom:1px solid #E2E2E2;">${escapeHtml(
              line.value
            )}</td>
          </tr>`
      )
      .join("");

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #E2E2E2;">
        <div style="background:#0A0A0A;color:#FFFFFF;padding:18px 20px;border-bottom:4px solid #E10600;">
          <h2 style="margin:0;font-style:italic;letter-spacing:0.5px;">S&amp;H AUTO FINDER</h2>
          <p style="margin:4px 0 0;font-size:13px;color:#E5E5E5;">${escapeHtml(
            payload.heading
          )}</p>
        </div>
        <div style="padding:20px;background:#FFFFFF;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            ${rowsHtml}
          </table>
          <div style="margin-top:20px;">
            <a href="${escapeHtml(siteUrl)}/admin"
               style="display:inline-block;background:#E10600;color:#FFFFFF;text-decoration:none;font-weight:700;padding:10px 18px;font-size:13px;text-transform:uppercase;">
              Open Admin Dashboard
            </a>
          </div>
        </div>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: recipients,
        subject: payload.subject,
        html,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("[notifications] Resend API error:", res.status, text);
    }
  } catch (err) {
    console.error("[notifications] Failed to send admin notification:", err);
  }
}
