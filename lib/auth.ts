import {
  requestOneTimeCode,
  requestPasswordReset,
  resendConfirmation,
  signIn,
  signInWithCode,
  signUp,
  updatePassword,
} from "./authActions";

/* The only door between the account forms and the account service. */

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
export type OneTimeCodeSignInInput = { email: string; code: string; remember: boolean };

/** Also the `id` of the matching form control. */
export type AuthField =
  | "fullName"
  | "storeName"
  | "email"
  | "password"
  | "code"
  | "consent";

/** Messages in Turkish, ready to be shown under the field. */
export type FieldErrors = Partial<Record<AuthField, string>>;

export type AuthError =
  | { code: "not_connected" }
  | { code: "validation_error"; fieldErrors: FieldErrors }
  | { code: "invalid_credentials" }
  | { code: "email_not_confirmed" }
  | { code: "email_delivery_restricted" }
  | { code: "email_rate_limited" }
  | { code: "session_expired" }
  | { code: "network_error" }
  | { code: "server_error" }
  | { code: "rate_limited" };

/** `signedIn`: the session exists and the account can be opened. */
export type AuthResult =
  | { ok: true; signedIn?: boolean }
  | { ok: false; error: AuthError };

export type AuthService = {
  signIn(input: SignInInput): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  resendConfirmation(input: { email: string }): Promise<AuthResult>;
  requestPasswordReset(input: PasswordResetInput): Promise<AuthResult>;
  requestOneTimeCode(input: OneTimeCodeInput): Promise<AuthResult>;
  signInWithCode(input: OneTimeCodeSignInInput): Promise<AuthResult>;
  updatePassword(input: { password: string }): Promise<AuthResult>;
};

/** Supabase through the server, see lib/authActions.ts and docs/AUTH.md. */
export const auth: AuthService = {
  signIn,
  signUp,
  resendConfirmation,
  requestPasswordReset,
  requestOneTimeCode,
  signInWithCode,
  updatePassword,
};
