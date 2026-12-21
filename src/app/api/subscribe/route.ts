import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { subscribeSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const limit = rateLimit(`subscribe:${getClientIp(request)}`, 5);
  if (!limit.success) {
    return NextResponse.json(
      { error: "Moc pokusů najednou. Zkus to prosím za minutu." },
      { status: 429 }
    );
  }

  const parsed = subscribeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Tenhle e-mail nevypadá správně. Zkontroluj ho prosím." },
      { status: 400 }
    );
  }

  try {
    // Opakované přihlášení nic nezmění a neprozradí, že e-mail už známe
    await prisma.subscriber.upsert({
      where: { email: parsed.data.email },
      update: {},
      create: { email: parsed.data.email },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Subscribe error:", error);
    return NextResponse.json(
      { error: "E-mail se nepodařilo uložit. Zkus to prosím za chvíli znovu." },
      { status: 500 }
    );
  }
}
