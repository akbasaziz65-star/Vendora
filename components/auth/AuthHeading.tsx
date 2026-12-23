import styles from "./Auth.module.css";

/** The only h1 of an account page. The second half of the title is italic. */
export function AuthHeading({
  title,
  emphasis,
  description,
}: {
  title: string;
  emphasis: string;
  description: string;
}) {
  return (
    <div className={`stagger row-start-1 ${styles.heading}`}>
      {/* One line from 1024px on, so the switch below keeps its place. On
          phones it may use most of the gutter for the same reason. */}
      <h1 className="headline -mr-4 animate-fade-up text-auth lg:whitespace-nowrap">
        <span className="inline-block">{title}</span>{" "}
        <em className="inline-block">{emphasis}</em>
      </h1>
      <p className="mt-3 animate-fade-up text-sm text-body">{description}</p>
    </div>
  );
}

