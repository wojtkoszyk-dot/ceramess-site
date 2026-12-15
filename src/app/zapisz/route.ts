import { getLocale } from "@/i18n/get-locale";
import { subscribe } from "@/lib/subscribe";

export async function POST(request: Request) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "");
  const privacy = form.get("privacy") === "on";
  const locale = await getLocale();
  const result = await subscribe(email, privacy, locale);
  const url = new URL("/", request.url);
  const zapis = result.ok ? (result.status === "already" ? "jest" : "ok") : "blad";
  url.searchParams.set("zapis", zapis);
  url.hash = "kontakt";
  return Response.redirect(url, 303);
}
