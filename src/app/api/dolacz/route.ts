const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Subscription = {
  email?: unknown;
  privacy?: unknown;
};

async function brevoError(response: Response) {
  const body = await response.text().catch(() => "");
  console.error("Brevo request failed", response.status, body.slice(0, 300));
}

export async function POST(request: Request) {
  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  const notifyEmail = process.env.BREVO_NOTIFY_EMAIL;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "Ceramess";

  if (!apiKey || !Number.isInteger(listId) || !notifyEmail || !senderEmail) {
    return Response.json({ ok: false }, { status: 500 });
  }

  let payload: Subscription;
  try {
    payload = (await request.json()) as Subscription;
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  if (!emailPattern.test(email) || email.length > 254 || payload.privacy !== true) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const headers = {
    "api-key": apiKey,
    accept: "application/json",
    "content-type": "application/json",
  };

  const contactResponse = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers,
    body: JSON.stringify({
      email,
      listIds: [listId],
      updateEnabled: true,
    }),
  });

  if (!contactResponse.ok) {
    await brevoError(contactResponse);
    return Response.json({ ok: false }, { status: 502 });
  }

  const mailResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers,
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: notifyEmail, name: "Ceramess" }],
      subject: "Nowy zapis do newslettera",
      textContent: `Na listę newslettera zapisał się adres: ${email}`,
    }),
  });

  if (!mailResponse.ok) {
    await brevoError(mailResponse);
    return Response.json({ ok: false }, { status: 502 });
  }

  return Response.json({ ok: true });
}
