"use server";

import { subscribe } from "@/lib/subscribe";

export async function subscribeToNewsletter(email: string, privacy: boolean) {
  return subscribe(email, privacy);
}
