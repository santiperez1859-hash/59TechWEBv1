const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers };
  }
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Method not allowed" });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return json(400, { error: "Invalid JSON" });
  }

  const email = String(payload.email || "").trim().toLowerCase();
  const name = String(payload.name || "Cliente 59 Tech").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { error: "Invalid email" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.WELCOME_FROM_EMAIL || "59 Tech <onboarding@resend.dev>";
  const companyEmail = process.env.COMPANY_EMAIL || "contacto@59tech.uy";
  const whatsappUrl = process.env.COMPANY_WHATSAPP_URL || "https://wa.me/59892768291";
  const logoUrl = process.env.BRAND_LOGO_URL || "";

  if (!apiKey) {
    return json(202, { ok: true, skipped: "RESEND_API_KEY is not configured" });
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: email,
      subject: "Bienvenido a 59 Tech",
      html: buildEmail({ name, companyEmail, whatsappUrl, logoUrl }),
    }),
  });

  if (!response.ok) {
    return json(response.status, { error: await response.text() });
  }

  return json(200, { ok: true });
}

function json(statusCode, body) {
  return { statusCode, headers, body: JSON.stringify(body) };
}

function buildEmail({ name, companyEmail, whatsappUrl, logoUrl }) {
  const logo = logoUrl
    ? `<img src="${escapeHtml(logoUrl)}" alt="59 Tech" style="width:64px;height:auto;border-radius:8px;margin-bottom:18px;">`
    : `<div style="width:64px;height:64px;border-radius:8px;background:#000;color:#fff;display:grid;place-items:center;font-weight:900;font-size:20px;margin-bottom:18px;">59</div>`;

  return `<!doctype html>
  <html>
    <body style="margin:0;background:#121111;color:#dfdcdc;font-family:Montserrat,Arial,sans-serif;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#121111;padding:32px 16px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#181616;border:1px solid rgba(223,220,220,.16);border-radius:12px;overflow:hidden;">
              <tr>
                <td style="padding:34px 30px 20px;">
                  ${logo}
                  <p style="margin:0 0 10px;color:#eb0f0f;font-size:12px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;">Cuenta creada</p>
                  <h1 style="margin:0;color:#ffffff;font-family:Futura,Montserrat,Arial,sans-serif;font-size:34px;line-height:1;text-transform:uppercase;">Bienvenido a 59 Tech</h1>
                  <p style="margin:18px 0 0;font-size:16px;line-height:1.65;color:#dfdcdc;">Hola ${escapeHtml(name)}, gracias por registrarte. Tu cuenta ya está lista para acceder a pagos, consultas rápidas y seguimiento privado de servicios.</p>
                </td>
              </tr>
              <tr>
                <td style="padding:0 30px 28px;">
                  <div style="background:#121111;border:1px solid rgba(235,15,15,.28);border-radius:10px;padding:18px;">
                    <p style="margin:0 0 10px;color:#ffffff;font-weight:800;">Qué podés hacer desde tu cuenta</p>
                    <p style="margin:0;color:#dfdcdc;line-height:1.6;">Pagar servicios por Prex, enviar comprobantes, consultar por WhatsApp y mantener tus datos actualizados.</p>
                  </div>
                  <p style="margin:22px 0 8px;color:#ffffff;font-weight:800;">Servicios 59 Tech</p>
                  <p style="margin:0;color:#dfdcdc;line-height:1.65;">Diseño gráfico, desarrollo web, automatización e IA, soluciones digitales, video/reels y soporte técnico.</p>
                  <div style="margin-top:24px;">
                    <a href="${escapeHtml(whatsappUrl)}" style="display:inline-block;background:#eb0f0f;color:#ffffff;text-decoration:none;font-weight:900;padding:13px 18px;border-radius:8px;">Contactar por WhatsApp</a>
                  </div>
                  <p style="margin:22px 0 0;color:#aaa;font-size:13px;line-height:1.6;">Correo de contacto: <a href="mailto:${escapeHtml(companyEmail)}" style="color:#ffffff;">${escapeHtml(companyEmail)}</a></p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
