import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "./session";

/** True when the request carries a valid admin session. Call it in every admin action and route. */
export async function isAdmin() {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}
