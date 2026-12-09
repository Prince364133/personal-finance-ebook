import { redirect } from "next/navigation";

export default async function CheckoutSuccessRedirectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === "string") q.set(k, v);
  }
  const suffix = q.toString();
  redirect(suffix ? `/thank-you?${suffix}` : "/thank-you");
}
