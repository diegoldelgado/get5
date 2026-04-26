import { clearManagerCookie } from "../../utils/jwt";

export default defineEventHandler((event) => {
  clearManagerCookie(event);
  return { ok: true };
});
