import { useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { ArrowRightIcon, MailIcon } from "@/components/marketing/icons";
import {
  anyPassword, checked, filled, newPassword, oneTimeCode, validEmail, type FieldRule,
} from "@/lib/authValidation";
import { api, type AuthOutcome } from "~/data";
import { EyeIcon, EyeOffIcon } from "~/ui/icons";
import { Button, Field, Note, Segments } from "~/ui/kit";

/* Sign in, sign up, one-time code, password reset and "check your e-mail".
   Shown without NavProvider and ShopProvider: App.tsx switches to the panel
   by itself once the session exists. Texts follow components/auth/*.tsx. */

type View = "login" | "signup" | "code" | "reset" | "sent";
type FieldName = "email" | "password" | "code" | "fullName" | "storeName" | "consent";
type Errors = Partial<Record<FieldName, string>>;
type Notice = { tone: "info" | "danger"; text: string };

const titles: Record<View, { title: ReactNode; lead: string }> = {
  login: { title: <>Tekrar <em>hoş geldin.</em></>, lead: "Mağazanın paneline giriş yap; ajanın hazırladıkları seni bekliyor." },
  signup: { title: <>Mağazanı <em>birlikte büyütelim.</em></>, lead: "Birkaç bilgiyle hesabını oluştur; ilk ilanını ajan birkaç dakika içinde hazırlasın." },
  code: { title: <>Kodla <em>giriş yap.</em></>, lead: "E-postana tek kullanımlık bir kod gönderelim." },
  reset: { title: <>Şifreni <em>yenile.</em></>, lead: "E-posta adresini yaz, yenileme bağlantısını gönderelim." },
  sent: { title: <>Neredeyse <em>tamam.</em></>, lead: "Son adım e-postanda." },
};

/** The rules of components/auth/*.tsx, plus the 72 byte limit of lib/authActions.ts (not importable here). */
const signUpPassword: FieldRule = (input) =>
  newPassword(input) ??
  (new TextEncoder().encode(input.value).length > 72 ? "Şifren çok uzun. Daha kısa bir şifre yaz." : undefined);

const value = (form: HTMLFormElement, name: string) => (form.elements.namedItem(name) as HTMLInputElement).value;
const isChecked = (form: HTMLFormElement, name: string) => (form.elements.namedItem(name) as HTMLInputElement).checked;

/** Runs the rules on the named inputs and returns the messages of the wrong ones. */
function check(form: HTMLFormElement, rules: Partial<Record<FieldName, FieldRule>>): Errors {
  const found: Errors = {};
  for (const [name, rule] of Object.entries(rules) as [FieldName, FieldRule][]) {
    const message = rule(form.elements.namedItem(name) as HTMLInputElement);
    if (message) found[name] = message;
  }
  return found;
}

/** A refusal from the service goes under its field, or into a note. */
function report(outcome: AuthOutcome, setErrors: (errors: Errors) => void, setNotice: (notice: Notice) => void) {
  if (outcome.ok) return;
  if (outcome.field) setErrors({ [outcome.field]: outcome.message } as Errors);
  else setNotice({ tone: "danger", text: outcome.message });
}

const emailProps = {
  name: "email",
  type: "email",
  label: "E-posta",
  placeholder: "ornek@magazan.com",
  autoComplete: "username",
  inputMode: "email",
  autoCapitalize: "none",
  autoCorrect: "off",
  spellCheck: false,
} as const;

export function Auth() {
  const [view, setView] = useState<View>("login");
  const { title, lead } = titles[view];
  return (
    <main className="no-bar h-full animate-fade-in overflow-y-auto overscroll-contain bg-ground px-5 pt-[calc(var(--top)+24px)] pb-[calc(var(--bottom)+32px)]">
      <Brand />
      <h1 className="headline mt-10 text-auth">{title}</h1>
      <p className="mt-3 text-sm text-body">{lead}</p>
      {(view === "login" || view === "signup") && (
        <div className="mt-6">
          <Segments
            label="Hesap"
            value={view}
            choose={setView}
            options={[{ value: "login", label: "Giriş yap" }, { value: "signup", label: "Kayıt ol" }]}
          />
        </div>
      )}
      {view === "login" && <LoginView go={setView} />}
      {view === "signup" && <SignupView go={setView} />}
      {view === "code" && <CodeView go={setView} />}
      {view === "reset" && <ResetView go={setView} />}
      {view === "sent" && <SentView go={setView} />}
    </main>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5 text-md leading-none font-semibold">
      <svg viewBox="0 0 24 22" width="24" height="22" fill="currentColor" aria-hidden="true">
        {/* Same mark as components/site/Logo.tsx. */}
        <path d="M1.84 4.5h6.89L12 13l5-13h7l-9 22H9z" />
        <path d="M0 0h7l1.92 5H2.05z" className="fill-accent" />
      </svg>
      <span translate="no">Vendora</span>
    </div>
  );
}

function Alert({ notice }: { notice?: Notice }) {
  if (!notice) return null;
  return (
    <div role={notice.tone === "danger" ? "alert" : "status"} className="mt-4">
      <Note tone={notice.tone}>{notice.text}</Note>
    </div>
  );
}

function TextLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="press -m-2 rounded-sm p-2 font-semibold underline underline-offset-2">
      {children}
    </button>
  );
}

function Divider() {
  return (
    <div className="my-6 flex items-center gap-4 text-xs text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
      veya
    </div>
  );
}

/** Password with the eye that shows and hides it. */
function PasswordField(props: Omit<ComponentProps<typeof Field>, "type" | "after">) {
  const [shown, setShown] = useState(false);
  return (
    <Field
      {...props}
      type={shown ? "text" : "password"}
      spellCheck={false}
      after={
        <button
          type="button"
          aria-label={shown ? "Şifreyi gizle" : "Şifreyi göster"}
          onClick={() => setShown(!shown)}
          className="press grid size-11 place-items-center rounded-full text-body"
        >
          {shown ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
        </button>
      }
    />
  );
}

function LoginView({ go }: { go: (view: View) => void }) {
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<Notice>();
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const found = check(form, { email: validEmail, password: anyPassword });
    setErrors(found);
    setNotice(undefined);
    if (Object.keys(found).length) return;
    setBusy(true);
    const outcome = await api.auth.signIn({
      email: value(form, "email"),
      password: value(form, "password"),
      remember: isChecked(form, "remember"),
    });
    setBusy(false);
    report(outcome, setErrors, setNotice);
  }

  return (
    <form noValidate onSubmit={submit} className="mt-6">
      <Field {...emailProps} error={errors.email} />
      <div className="mt-4">
        <PasswordField
          name="password"
          label="Şifre"
          placeholder="Şifren"
          autoComplete="current-password"
          error={errors.password}
          aside={
            <button type="button" onClick={() => go("reset")} className="press -m-3 p-3 text-xs text-body underline underline-offset-2">
              Şifremi unuttum
            </button>
          }
        />
      </div>
      <label className="mt-4 flex min-h-11 items-center gap-3 text-ui">
        <input name="remember" type="checkbox" defaultChecked className="size-5 accent-ink" />
        Beni hatırla
      </label>
      <Alert notice={notice} />
      <Button type="submit" wide busy={busy} iconAfter={ArrowRightIcon} className="mt-4">Giriş yap</Button>
      <Divider />
      <Button type="button" look="secondary" wide icon={MailIcon} onClick={() => go("code")} className="px-4 text-ui">
        E-postama tek kullanımlık kod gönder
      </Button>
      <p className="mt-6 text-center text-sm text-body">
        Hesabın yok mu? <TextLink onClick={() => go("signup")}>Kayıt ol</TextLink>
      </p>
    </form>
  );
}

function SignupView({ go }: { go: (view: View) => void }) {
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<Notice>();
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const found = check(form, {
      fullName: filled("Adını ve soyadını yaz."),
      storeName: filled("Mağaza adını yaz."),
      email: validEmail,
      password: signUpPassword,
      consent: checked("Devam etmek için bu kutuyu işaretle."),
    });
    setErrors(found);
    setNotice(undefined);
    if (Object.keys(found).length) return;
    setBusy(true);
    const outcome = await api.auth.signUp({
      fullName: value(form, "fullName").trim(),
      storeName: value(form, "storeName").trim(),
      email: value(form, "email"),
      password: value(form, "password"), // exactly as typed
    });
    setBusy(false);
    if (outcome.ok && !outcome.signedIn) go("sent");
    else report(outcome, setErrors, setNotice);
  }

  return (
    <form noValidate onSubmit={submit} className="mt-6">
      <Field name="fullName" label="Ad soyad" placeholder="Ece Kaya" autoComplete="name" autoCapitalize="words" error={errors.fullName} />
      <div className="mt-4">
        <Field name="storeName" label="Mağaza adı" placeholder="Kaya Seramik" autoComplete="organization" error={errors.storeName} />
      </div>
      <div className="mt-4">
        <Field {...emailProps} autoComplete="email" error={errors.email} />
      </div>
      <div className="mt-4">
        <PasswordField
          name="password"
          label="Şifre"
          placeholder="En az 8 karakter"
          autoComplete="new-password"
          error={errors.password}
        />
      </div>
      {/* No links and no recorded consent until the two texts exist, as on the web. */}
      <div className="mt-4">
        <label className="flex items-start gap-3 text-ui">
          <input
            name="consent"
            type="checkbox"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "consent-error" : "consent-note"}
            className="mt-0.5 size-5 shrink-0 accent-ink"
          />
          <span>Kullanım koşullarını kabul ediyorum, KVKK aydınlatma metnini okudum.</span>
        </label>
        <p id="consent-note" className="mt-2 text-xs text-muted">
          Bu metinler henüz hazır değil. Şimdi verdiğin onay kaydedilmez ve geçerli sayılmaz.
        </p>
        {errors.consent && <p id="consent-error" role="alert" className="mt-2 text-xs text-danger-ink">{errors.consent}</p>}
      </div>
      <Alert notice={notice} />
      <Button type="submit" wide busy={busy} iconAfter={ArrowRightIcon} className="mt-4">Hesabımı oluştur</Button>
      <p className="mt-6 text-center text-sm text-body">
        Zaten hesabın var mı? <TextLink onClick={() => go("login")}>Giriş yap</TextLink>
      </p>
    </form>
  );
}

function CodeView({ go }: { go: (view: View) => void }) {
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<Notice>();
  const [busy, setBusy] = useState(false);

  /** First the address: the code goes to it. */
  async function askCode(form: HTMLFormElement) {
    const found = check(form, { email: validEmail });
    setErrors(found);
    setNotice(undefined);
    if (Object.keys(found).length) return;
    setBusy(true);
    const outcome = await api.auth.sendCode(value(form, "email"));
    setBusy(false);
    if (outcome.ok) {
      setSent(true);
      setNotice({ tone: "info", text: "Bu adresle bir hesap varsa kod gönderildi. E-postandaki kodu aşağıya yaz." });
    } else {
      report(outcome, setErrors, setNotice);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!sent) return askCode(form);
    const found = check(form, { email: validEmail, code: oneTimeCode });
    setErrors(found);
    setNotice(undefined);
    if (Object.keys(found).length) return;
    setBusy(true);
    const outcome = await api.auth.signInWithCode({
      email: value(form, "email"),
      code: value(form, "code"),
      remember: isChecked(form, "remember"),
    });
    setBusy(false);
    report(outcome, setErrors, setNotice);
  }

  return (
    <form noValidate onSubmit={submit} className="mt-6">
      <Field {...emailProps} readOnly={sent} error={errors.email} />
      {sent && (
        <>
          <div className="mt-4">
            <Field
              name="code"
              label="Tek kullanımlık kod"
              placeholder="E-postandaki kod"
              autoComplete="one-time-code"
              inputMode="numeric"
              error={errors.code}
            />
          </div>
          <label className="mt-4 flex min-h-11 items-center gap-3 text-ui">
            <input name="remember" type="checkbox" defaultChecked className="size-5 accent-ink" />
            Beni hatırla
          </label>
        </>
      )}
      <Alert notice={notice} />
      <Button type="submit" wide busy={busy} iconAfter={ArrowRightIcon} className="mt-4">
        {sent ? "Kodla giriş yap" : "Kodu gönder"}
      </Button>
      {sent && (
        <>
          <Button
            type="button"
            look="secondary"
            wide
            className="mt-3"
            disabled={busy}
            onClick={(event) => {
              const form = event.currentTarget.form;
              if (form) void askCode(form);
            }}
          >
            Yeni kod gönder
          </Button>
          <p className="mt-4 text-center text-sm text-body">
            <TextLink onClick={() => { setSent(false); setNotice(undefined); }}>E-postayı değiştir</TextLink>
          </p>
        </>
      )}
      <p className="mt-6 text-center text-sm text-body">
        <TextLink onClick={() => go("login")}>Giriş ekranına dön</TextLink>
      </p>
    </form>
  );
}

function ResetView({ go }: { go: (view: View) => void }) {
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<Notice>();
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const found = check(form, { email: validEmail });
    setErrors(found);
    setNotice(undefined);
    if (Object.keys(found).length) return;
    setBusy(true);
    const outcome = await api.auth.sendPasswordReset(value(form, "email"));
    setBusy(false);
    if (outcome.ok) {
      setNotice({ tone: "info", text: "Bu adresle bir hesap varsa şifre yenileme bağlantısı gönderildi. E-postanı kontrol et." });
    } else {
      report(outcome, setErrors, setNotice);
    }
  }

  return (
    <form noValidate onSubmit={submit} className="mt-6">
      <Field {...emailProps} error={errors.email} />
      <Alert notice={notice} />
      <Button type="submit" wide busy={busy} iconAfter={ArrowRightIcon} className="mt-4">Bağlantı gönder</Button>
      <p className="mt-6 text-center text-sm text-body">
        <TextLink onClick={() => go("login")}>Giriş ekranına dön</TextLink>
      </p>
    </form>
  );
}

/** After sign up: the account opens once the link in the mail is followed. */
function SentView({ go }: { go: (view: View) => void }) {
  return (
    <div className="mt-6">
      <Note tone="info" icon={MailIcon}>
        E-postanı kontrol et. Hesabını açmak için gönderilen bağlantıya tıkla. Bu adresle zaten bir hesabın varsa giriş yap.
      </Note>
      <Button type="button" look="secondary" wide className="mt-6" onClick={() => go("login")}>
        Giriş ekranına dön
      </Button>
    </div>
  );
}
