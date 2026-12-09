import { subscribe } from "@/lib/subscribe";

type Subscription = {
  email?: unknown;
  privacy?: unknown;
};

export async function POST(request: Request) {
  let payload: Subscription;
  try {
    payload = (await request.json()) as Subscription;
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const email = typeof payload.email === "string" ? payload.email : "";
  const result = await subscribe(email, payload.privacy === true);
  return Response.json(result, { status: result.ok ? 200 : 400 });
}
