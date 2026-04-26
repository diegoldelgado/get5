import { z } from "zod";
import bcrypt from "bcryptjs";
import { getDb } from "../../utils/db";
import { signManagerToken, setManagerCookie } from "../../utils/jwt";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export default defineEventHandler(async (event) => {
  const body = bodySchema.parse(await readBody(event));
  const db = getDb();
  const user = await db
    .selectFrom("users")
    .selectAll()
    .where("email", "=", body.email.toLowerCase())
    .executeTakeFirst();
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: "Invalid credentials",
    });
  }
  const ok = await bcrypt.compare(body.password, user.password_hash);
  if (!ok) {
    throw createError({
      statusCode: 401,
      statusMessage: "Invalid credentials",
    });
  }
  const token = await signManagerToken({
    sub: user.id,
    companyId: user.company_id,
    email: user.email,
    name: user.name,
  });
  setManagerCookie(event, token);
  return {
    ok: true,
    user: { name: user.name, email: user.email, companyId: user.company_id },
  };
});
