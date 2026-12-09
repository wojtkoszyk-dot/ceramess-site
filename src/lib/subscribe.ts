const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function brevoError(response: Response) {
  const body = await response.text().catch(() => "");
  console.error("Brevo request failed", response.status, body.slice(0, 300));
}

export async function subscribe(emailInput: string, privacy: boolean) {
  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  const notifyEmail = process.env.BREVO_NOTIFY_EMAIL;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "Ceramess";

  console.info("Newsletter signup started");

  if (!apiKey || !Number.isInteger(listId) || !notifyEmail || !senderEmail) {
    console.error("Newsletter signup is missing configuration");
    return { ok: false as const };
  }

  const email = emailInput.trim().toLowerCase();
  if (!emailPattern.test(email) || email.length > 254 || !privacy) {
    console.error("Newsletter signup rejected the form");
    return { ok: false as const };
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
    return { ok: false as const };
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
    return { ok: false as const };
  }

  console.info("Newsletter signup saved");
  return { ok: true as const };
}
