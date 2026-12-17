import styles from "./HomeShowcase.module.css";

export function HomeSectionHeading({ id, title, description, eyebrow }: {
  id: string;
  title: string;
  description: string;
  eyebrow?: string;
}) {
  return <div className={styles.sectionHeading}>
    {eyebrow && <p className={styles.eyebrow} lang="en">{eyebrow}</p>}
    <h2 id={id}>{title}</h2>
    <p className={styles.sectionDescription}>{description}</p>
  </div>;
}
