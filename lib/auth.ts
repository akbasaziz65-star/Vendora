/* The only door between the account forms and the account service.

   Nothing is connected yet, and the types below are what the forms need, not
   an agreed API. Open questions for the backend: docs/AUTH.md. */

export type SignInInput = {
  email: string;
  password: string;
  /** Wish for a longer session. The browser never keeps the password. */
  remember: boolean;
};

/** The consent box is left out: its texts do not exist, so it proves nothing. */
export type SignUpInput = {
  fullName: string;
  storeName: string;
  email: string;
  password: string;
};

export type PasswordResetInput = { email: string };
export type OneTimeCodeInput = { email: string };

/** Also the `id` of the matching form control. */
export type AuthField =
  | "fullName"
  | "storeName"
  | "email"
  | "password"
  | "consent";

/** Messages in Turkish, ready to be shown under the field. */
export type FieldErrors = Partial<Record<AuthField, string>>;

export type AuthError =
  | { code: "not_connected" }
  | { code: "validation_error"; fieldErrors: FieldErrors }
  | { code: "network_error" }
  | { code: "server_error" }
  | { code: "rate_limited" };

export type AuthResult = { ok: true } | { ok: false; error: AuthError };

export type AuthService = {
  signIn(input: SignInInput): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  requestPasswordReset(input: PasswordResetInput): Promise<AuthResult>;
  requestOneTimeCode(input: OneTimeCodeInput): Promise<AuthResult>;
};

/** Answers at once. It takes no input, so no form value gets any further. */
async function notConnected(): Promise<AuthResult> {
  return { ok: false, error: { code: "not_connected" } };
}

/** Replace this object to connect the backend; the forms stay as they are. */
export const auth: AuthService = {
  signIn: notConnected,
  signUp: notConnected,
  requestPasswordReset: notConnected,
  requestOneTimeCode: notConnected,
};
