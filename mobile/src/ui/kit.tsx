import {
  createContext, useCallback, useContext, useEffect, useId, useRef, useState,
  type ButtonHTMLAttributes, type ComponentType, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes,
} from "react";
import { type IconProps } from "@/components/marketing/icons";
import { StarIcon } from "@/components/panel/icons";
import { cx } from "@/lib/cx";
import { initials } from "@/lib/panel/format";
import { useBackKey, useNav } from "~/nav";
import { ChevronLeftIcon } from "./icons";

/* The parts of the phone design. A screen is built from these; a class for one
   place goes in `className`. Colours and sizes come from app/globals.css. */

export type Icon = ComponentType<IconProps>;

/* ---------------------------------------------------------------- Layout */

/** One screen: heading, what scrolls, and `footer` that stays above the bottom bar. */
export function Screen({
  title, subtitle, back, action, footer, header, children,
}: {
  title?: string;
  subtitle?: ReactNode;
  /** Round arrow before the title, for screens opened from the menu. */
  back?: boolean;
  /** Stands at the right. Without one the star opens Vendora AI; `null` leaves it empty. */
  action?: ReactNode;
  footer?: ReactNode;
  /** In place of title, subtitle, back and action. */
  header?: ReactNode;
  children: ReactNode;
}) {
  const nav = useNav();
  return (
    <main className="flex h-full animate-fade-in flex-col bg-ground">
      <div className={cx("no-bar flex-1 overflow-y-auto overscroll-contain px-5 pt-[calc(var(--top)+24px)]", !footer && "pb-[calc(var(--bottom)+var(--bar)+24px)]")}>
        {header ?? (
          <header className="mb-4 flex items-center gap-3">
            {back && (
              <button type="button" aria-label="Geri" onClick={nav.back} className="press grid size-11 shrink-0 place-items-center rounded-full bg-card">
                <ChevronLeftIcon className="size-4.5" />
              </button>
            )}
            <div className="min-w-0 flex-1">
              <h1 className="text-[1.5rem] leading-tight font-semibold tracking-[-0.3px]">{title}</h1>
              {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
            </div>
            {action === undefined && !back ? (
              <button type="button" aria-label="Vendora AI" onClick={() => nav.go({ name: "assistant" })} className="press grid size-11 shrink-0 place-items-center rounded-full bg-accent">
                <StarIcon className="size-3.5" />
              </button>
            ) : action}
          </header>
        )}
        {children}
      </div>
      {footer && <div className="px-5 pb-[calc(var(--bottom)+var(--bar)+20px)]">{footer}</div>}
    </main>
  );
}

export function Card({ dark, className, children }: { dark?: boolean; className?: string; children: ReactNode }) {
  return <section className={cx("rounded-lg p-4.5", dark ? "bg-dark text-white" : "bg-card", className)}>{children}</section>;
}

/** "Son siparişler   Tümü" */
export function Heading({ children, link }: { children: ReactNode; link?: { text: string; open: () => void } }) {
  return (
    <div className="mt-6 mb-3 flex items-center justify-between">
      <h2 className="text-title font-semibold">{children}</h2>
      {link && <button type="button" onClick={link.open} className="press -m-3 p-3 text-xs text-body underline underline-offset-2">{link.text}</button>}
    </div>
  );
}

/* --------------------------------------------------------------- Actions */

const looks = {
  primary: "bg-ink text-white",
  secondary: "border border-line bg-card text-ink",
  accent: "bg-accent text-ink",
  danger: "border border-line bg-card text-danger-ink",
  light: "bg-white text-ink",
};

export function Button({
  look = "primary", size = "md", wide, icon: IconBefore, iconAfter: IconAfter, busy, className, children, disabled, ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  look?: keyof typeof looks;
  size?: "sm" | "md";
  wide?: boolean;
  icon?: Icon;
  iconAfter?: Icon;
  /** Shows a spinner and takes no more taps. */
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || busy}
      className={cx(
        "press inline-flex items-center justify-center gap-2.5 rounded-full font-medium disabled:opacity-50",
        size === "sm" ? "min-h-11 px-5 text-ui" : "min-h-13 px-6 text-md",
        wide && "w-full",
        looks[look],
        className,
      )}
    >
      {busy ? <Spinner /> : IconBefore && <IconBefore className="size-4.5" />}
      {children}
      {!busy && IconAfter && <IconAfter className="size-4" />}
    </button>
  );
}

export const Spinner = () => <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />;

/** White pill of choices with counts, "Tümü 8". Scrolls sideways when it is too long. */
export function Chips<Value extends string>({
  value, choose, options, label,
}: {
  value: Value;
  choose: (value: Value) => void;
  options: readonly { value: Value; label: string; count?: number }[];
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="no-bar mb-4 flex overflow-x-auto rounded-full bg-card p-1">
      {options.map((option) => {
        const chosen = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={chosen}
            onClick={() => choose(option.value)}
            className={cx("flex min-h-10 shrink-0 grow items-center justify-center gap-2 rounded-full px-4 text-ui font-medium whitespace-nowrap", chosen ? "bg-ink text-white" : "text-body")}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={cx("grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-2xs font-medium", chosen ? "bg-accent text-ink" : "bg-fill")}>{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Two or three choices of equal width on a grey track, "Giriş yap | Kayıt ol". */
export function Segments<Value extends string>({
  value, choose, options, label, disabled,
}: {
  value: Value;
  choose: (value: Value) => void;
  options: readonly { value: Value; label: string }[];
  label: string;
  disabled?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-track p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={disabled}
          aria-pressed={option.value === value}
          onClick={() => choose(option.value)}
          className={cx("min-h-10 flex-1 rounded-full text-sm font-medium", option.value === value ? "bg-card shadow-tab" : "text-body")}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ on, change, label, disabled }: { on: boolean; change: (on: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => change(!on)}
      className={cx("flex h-7 w-12 shrink-0 items-center rounded-full px-0.5 transition-colors disabled:opacity-50", on ? "bg-ink" : "bg-decor")}
    >
      <span className={cx("size-6 rounded-full transition-motion", on ? "translate-x-5 bg-accent" : "bg-white")} />
    </button>
  );
}

/* ---------------------------------------------------------------- Fields */

type FieldFrame = { label: string; error?: string; hint?: ReactNode; /** Right of the label, "Şifremi unuttum". */ aside?: ReactNode };
const field = "w-full rounded-md border bg-card px-4 text-base placeholder:text-muted";

function Framed({ id, label, error, hint, aside, children }: FieldFrame & { id: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-ui font-medium">{label}</label>
        {aside}
      </div>
      {children}
      {(error ?? hint) && <p id={`${id}-note`} role={error ? "alert" : undefined} className={cx("mt-1.5 text-xs", error ? "text-danger-ink" : "text-muted")}>{error ?? hint}</p>}
    </div>
  );
}

export function Field({ label, error, hint, aside, after, className, ...props }: InputHTMLAttributes<HTMLInputElement> & FieldFrame & { /** Button inside the field, at the right. */ after?: ReactNode }) {
  const id = useId();
  return (
    <Framed {...{ id, label, error, hint, aside }}>
      <div className="relative">
        <input id={id} aria-invalid={Boolean(error)} aria-describedby={error ?? hint ? `${id}-note` : undefined} {...props} className={cx(field, "h-12.5", error ? "border-danger-ink" : "border-line", after ? "pr-12" : undefined, className)} />
        {after && <div className="absolute inset-y-0 right-1 grid place-items-center">{after}</div>}
      </div>
    </Framed>
  );
}

export function Area({ label, error, hint, aside, className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & FieldFrame) {
  const id = useId();
  return (
    <Framed {...{ id, label, error, hint, aside }}>
      <textarea id={id} rows={5} aria-invalid={Boolean(error)} aria-describedby={error ?? hint ? `${id}-note` : undefined} {...props} className={cx(field, "py-3 text-sm", error ? "border-danger-ink" : "border-line", className)} />
    </Framed>
  );
}

/* ----------------------------------------------------------- Small parts */

const tones = {
  success: "bg-success text-success-ink",
  warning: "bg-warning text-warning-ink",
  danger: "bg-danger text-danger-ink",
  info: "bg-info text-info-ink",
  neutral: "bg-track text-body",
  dark: "bg-dark text-white",
  accent: "bg-accent text-ink",
  plain: "bg-fill text-ink",
};
export type Tone = keyof typeof tones;

/** "Teslim edildi" (square), "Bağlı" (`round`) */
export function Badge({ tone, round, children }: { tone: Tone; round?: boolean; children: ReactNode }) {
  return <span className={cx("inline-block px-2.5 text-2xs font-medium whitespace-nowrap", round ? "rounded-full py-1" : "rounded-sm py-0.5", tones[tone])}>{children}</span>;
}

/** Initials in a circle. The place in a list chooses the colour. */
export function Avatar({ name, index = 0, large }: { name: string; index?: number; large?: boolean }) {
  const order: Tone[] = ["accent", "dark", "warning", "success", "neutral"];
  return (
    <span aria-hidden="true" className={cx("grid shrink-0 place-items-center rounded-full font-semibold", large ? "size-13 text-md" : "size-10 text-xs", tones[order[index % order.length]])}>
      {initials(name)}
    </span>
  );
}

/** Icon in a rounded square. */
export function IconBox({ icon: Shown, tone, large }: { icon: Icon; tone: Tone; large?: boolean }) {
  return (
    <span aria-hidden="true" className={cx("grid shrink-0 place-items-center rounded-md", large ? "size-13" : "size-10", tones[tone])}>
      <Shown className={large ? "size-5.5" : "size-4.5"} />
    </span>
  );
}

export function Progress({ value, most, label, tone = "ink", onDark }: { value: number; most: number; label: string; tone?: "ink" | "accent" | "warning"; onDark?: boolean }) {
  const share = most > 0 ? Math.min(100, (value / most) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={most} className={cx("h-2 overflow-hidden rounded-full", onDark ? "bg-body" : "bg-track")}>
      <div style={{ width: `${share}%` }} className={cx("h-full rounded-full", { ink: "bg-ink", accent: "bg-accent", warning: "bg-[#e0954a]" }[tone])} />
    </div>
  );
}

/** Coloured note, "Tasarım örneği. Bağlantılar proje aşamasında". */
export function Note({ tone = "info", icon: Shown, children }: { tone?: "info" | "warning" | "danger"; icon?: Icon; children: ReactNode }) {
  const look = { info: "bg-accent-soft text-info-ink", warning: "border border-warning bg-warning/40 text-warning-ink", danger: "bg-danger text-danger-ink" }[tone];
  return (
    <div className={cx("flex gap-3 rounded-md px-4 py-3 text-ui", look)}>
      {Shown && <Shown className="mt-0.5 size-4 shrink-0" />}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- States */

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-lg bg-card px-6 py-10 text-center">
      <h2 className="font-medium">{title}</h2>
      {children && <p className="mt-1 text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Loading() {
  return <div role="status" aria-label="Yükleniyor" className="grid h-full min-h-60 place-items-center text-muted"><Spinner /></div>;
}

export function Failed({ retry, children }: { retry: () => void; children?: ReactNode }) {
  return (
    <div className="grid h-full min-h-60 place-content-center gap-3 px-8 text-center">
      <h2 className="text-title font-semibold">Bağlanamadık</h2>
      <p className="mb-2 text-sm text-muted">İnternet bağlantını kontrol edip tekrar dene.</p>
      <Button onClick={retry}>Tekrar dene</Button>
      {children}
    </div>
  );
}

/** Slides up from the bottom, above the bar. The back key and the shade close it. */
export function Sheet({ open, close, title, children }: { open: boolean; close: () => void; title: string; children: ReactNode }) {
  useBackKey(open, close);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) box.current?.focus();
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-overlay flex flex-col justify-end">
      <button type="button" aria-label="Kapat" tabIndex={-1} onClick={close} className="absolute inset-0 animate-fade-in bg-ink/40" />
      <div ref={box} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className="no-bar relative max-h-[88%] animate-fade-up overflow-y-auto rounded-t-xl bg-ground px-5 pt-3 pb-[calc(var(--bottom)+20px)] outline-none">
        <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <h2 className="mb-4 text-title font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  );
}

const ToastContext = createContext<(text: string) => void>(() => {});
/** Short message above the bar: `const toast = useToast(); toast("Kaydedildi.")` */
export const useToast = () => useContext(ToastContext);

export function Toaster({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ text: string; id: number }>();
  const show = useCallback((text: string) => setMessage({ text, id: Date.now() }), []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(undefined), 4500);
    return () => clearTimeout(timer);
  }, [message]);
  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-5 bottom-[calc(var(--bottom)+var(--bar)+16px)] z-overlay">
        {message && <p key={message.id} className="animate-fade-up rounded-md bg-ink px-4 py-3 text-center text-ui text-white shadow-hero">{message.text}</p>}
      </div>
    </ToastContext>
  );
}
