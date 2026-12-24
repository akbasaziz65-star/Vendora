/** Returns what to fix, or undefined when the field is fine. */
export type FieldRule = (input: HTMLInputElement) => string | undefined;

/** Any script and any form of name is welcome; only blanks are not. */
export function filled(message: string): FieldRule {
  return ({ value }) => (value.trim() ? undefined : message);
}

/** The browser itself trims an email field and checks the form of the address. */
export const validEmail: FieldRule = ({ value, validity }) => {
  if (!value) return "E-posta adresini yaz.";
  if (!validity.valid) return "Geçerli bir e-posta adresi yaz.";
  return undefined;
};

/** Sign in: whatever the password looks like, the service decides. */
export const anyPassword: FieldRule = ({ value }) =>
  value ? undefined : "Şifreni yaz.";

/** Sign up. Spaces count, and an emoji counts as one character. */
export const newPassword: FieldRule = (input) => {
  if (input.value && [...input.value].length < 8)
    return "Şifren en az 8 karakter olmalı.";
  return anyPassword(input);
};

export function checked(message: string): FieldRule {
  return (input) => (input.checked ? undefined : message);
}

/** Copied codes may bring a blank with them. */
export const oneTimeCode: FieldRule = ({ value }) =>
  /^\d{6,10}$/.test(value.replace(/\s/g, "")) ? undefined : "E-postandaki kodu rakamlarla yaz.";
