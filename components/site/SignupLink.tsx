import { ButtonLink } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import { HeaderStroke } from "./HeaderStroke";
import strokeStyles from "./HeaderStroke.module.css";
import { signupItem } from "./navigation";

/** The header call to action, shared by the desktop bar and the mobile menu. */
export function SignupLink({
  icon = true,
  withStroke = false,
  className,
}: {
  icon?: boolean;
  /** Draws an outline on hover, which then also moves the arrow. */
  withStroke?: boolean;
  className?: string;
}) {
  return (
    <ButtonLink
      href={signupItem.href}
      size="sm"
      iconMotion={withStroke ? undefined : "out"}
      trailingIcon={
        icon && (
          <svg
            aria-hidden="true"
            data-stroke-arrow=""
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-3.5!"
          >
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        )
      }
      className={cx(
        "whitespace-nowrap",
        withStroke && strokeStyles.signup,
        className,
      )}
    >
      {signupItem.label}
      {withStroke && <HeaderStroke variant="signup" />}
    </ButtonLink>
  );
}
