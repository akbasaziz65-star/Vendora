/**
 * Says that an account is open in this browser, for pages that are built
 * without a session: no script can read the cookies of the session itself.
 * proxy.ts writes it. Anybody else can too, so it may choose where a link goes
 * and nothing more.
 */
export const signedInCookie = "vendora-signed-in";
