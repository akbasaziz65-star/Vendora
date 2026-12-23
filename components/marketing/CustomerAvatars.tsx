import { cx } from "@/lib/cx";
import { PersonIcon, PlusIcon } from "./icons";

const avatarColors = [
  "bg-accent text-ink",
  "bg-dark text-white",
  "bg-line text-ink",
];

/** Anonymous shapes: they stand for customers, not for real people. */
export function CustomerAvatars() {
  const avatar =
    "grid size-8.5 place-items-center rounded-full border-2 border-card";

  return (
    // The white rims are invisible on the card; -ml-0.5 aligns the first
    // circle, not its rim, with the text.
    <span aria-hidden="true" className="-ml-0.5 flex">
      {avatarColors.map((colors) => (
        <span key={colors} className={cx(avatar, "-mr-2", colors)}>
          <PersonIcon className="size-4" />
        </span>
      ))}
      <span className={cx(avatar, "bg-card inset-ring inset-ring-line")}>
        <PlusIcon className="size-4" />
      </span>
    </span>
  );
}
