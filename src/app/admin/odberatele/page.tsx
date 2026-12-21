import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({ title: "E-maily pro Tichou poštu", noIndex: true });
export const dynamic = "force-dynamic";

export default async function SubscribersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !isAdmin(session.user.email, session.user.role)) {
    redirect("/ucet/prihlaseni");
  }

  const subscribers = await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-serif text-3xl">E-maily pro Tichou poštu</h1>
      <p className="mt-3 text-muted-foreground">
        Celkem {subscribers.length}. Slíbili jsme jim jedinou zprávu, až začneme.
      </p>
      {subscribers.length === 0 ? (
        <p className="mt-8">Zatím se nikdo nepřihlásil.</p>
      ) : (
        <table className="mt-8 w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-3 pr-4 font-medium">E-mail</th>
              <th className="py-3 font-medium">Přihlášen</th>
            </tr>
          </thead>
          <tbody>
            {subscribers.map((subscriber) => (
              <tr key={subscriber.id} className="border-b border-border/60">
                <td className="py-3 pr-4 [overflow-wrap:anywhere]">{subscriber.email}</td>
                <td className="py-3">
                  {subscriber.createdAt.toLocaleDateString("cs-CZ", { timeZone: "Europe/Prague" })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Link href="/admin" className="mt-8 inline-block text-sm text-primary hover:underline">
        Zpět do administrace
      </Link>
    </div>
  );
}
