import { subscribe } from "@/lib/subscribe";

export async function POST(request: Request) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "");
  const privacy = form.get("privacy") === "on";
  const result = await subscribe(email, privacy);
  const url = new URL("/", request.url);
  url.searchParams.set("zapis", result.ok ? "ok" : "blad");
  url.hash = "kontakt";
  return Response.redirect(url, 303);
}
