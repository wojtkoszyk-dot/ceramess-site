import type { Locale } from "@/i18n/config";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const welcome = {
  pl: {
    subject: "Dziękujemy za zapis do newslettera",
    text: "Dziękujemy za zapis.\n\nOd teraz raz w miesiącu podzielimy się nową inspiracją.\n\nCeramess",
  },
  en: {
    subject: "Thank you for joining the newsletter",
    text: "Thank you for signing up.\n\nFrom now on, once a month we'll share a new inspiration.\n\nCeramess",
  },
} as const;

async function brevoError(response: Response) {
  const body = await response.text().catch(() => "");
  console.error("Brevo request failed", response.status, body.slice(0, 300));
}

async function sendMail(
  headers: HeadersInit,
  message: {
    senderName: string;
    senderEmail: string;
    toEmail: string;
    toName: string;
    subject: string;
    textContent: string;
  },
) {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers,
    body: JSON.stringify({
      sender: { name: message.senderName, email: message.senderEmail },
      to: [{ email: message.toEmail, name: message.toName }],
      subject: message.subject,
      textContent: message.textContent,
    }),
  });

  if (!response.ok) {
    await brevoError(response);
    return false;
  }

  return true;
}

export async function subscribe(emailInput: string, privacy: boolean, locale: Locale = "pl") {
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

  const existingResponse = await fetch(
    `https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`,
    { headers },
  );

  if (existingResponse.ok) {
    const contact = (await existingResponse.json()) as { listIds?: number[] };
    if (contact.listIds?.includes(listId)) {
      console.info("Newsletter signup already on the list");
      return { ok: true as const, status: "already" as const };
    }
  } else if (existingResponse.status !== 404) {
    await brevoError(existingResponse);
    return { ok: false as const };
  } else {
    await existingResponse.text().catch(() => "");
  }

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

  const note = welcome[locale] ?? welcome.pl;
  const thanked = await sendMail(headers, {
    senderName,
    senderEmail,
    toEmail: email,
    toName: email,
    subject: note.subject,
    textContent: note.text,
  });

  if (!thanked) {
    return { ok: false as const };
  }

  const notified = await sendMail(headers, {
    senderName,
    senderEmail,
    toEmail: notifyEmail,
    toName: "Ceramess",
    subject: "Nowy zapis do newslettera",
    textContent: `Na listę newslettera zapisał się adres: ${email}`,
  });

  if (!notified) {
    return { ok: false as const };
  }

  console.info("Newsletter signup saved");
  return { ok: true as const, status: "ok" as const };
}
