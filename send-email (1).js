export default async function handler(event) {
  try {
    if (event.httpMethod !== "POST") {
      return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
    }

    const { to, subject, html } = JSON.parse(event.body || "{}");
    if (!to || !subject || !html) {
      return { statusCode: 400, body: JSON.stringify({ error: "Missing required fields: to, subject, html" }) };
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.FROM_EMAIL || "onboarding@resend.dev";

    if (!apiKey) {
      return { statusCode: 500, body: JSON.stringify({ error: "Missing RESEND_API_KEY env var" }) };
    }

    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ from, to, subject, html })
    });

    const data = await resp.json();
    if (!resp.ok) {
      console.error("Resend error:", data);
      return { statusCode: resp.status, body: JSON.stringify(data) };
    }

    return { statusCode: 200, body: JSON.stringify({ ok: true, id: data.id || null }) };
  } catch (e) {
    console.error("Unexpected error:", e);
    return { statusCode: 500, body: JSON.stringify({ error: "Server error" }) };
  }
}
