import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { createInterface } from "node:readline";

/**
 * Nastaví nové heslo do administrace: npm run admin:heslo
 * Heslo se při psaní nezobrazuje a uloží se jen jeho otisk.
 */
function ask(question: string, hidden = false): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
    if (hidden) {
      (rl as unknown as { _writeToOutput: (text: string) => void })._writeToOutput = () => undefined;
    }
  });
}

async function main() {
  const prisma = new PrismaClient();
  try {
    const email =
      (await ask("E-mail administrátora [admin@tichy-kout.cz]: ")).toLowerCase() ||
      "admin@tichy-kout.cz";
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.error("Účet s tímto e-mailem neexistuje.");
      process.exitCode = 1;
      return;
    }
    const password = await ask("Nové heslo (alespoň 12 znaků): ", true);
    if (password.length < 12) {
      console.error("Heslo je příliš krátké, nic se nezměnilo.");
      process.exitCode = 1;
      return;
    }
    if ((await ask("Heslo znovu: ", true)) !== password) {
      console.error("Hesla se neshodují, nic se nezměnilo.");
      process.exitCode = 1;
      return;
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(password, 12) },
    });
    console.log("Hotovo, nové heslo platí.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
