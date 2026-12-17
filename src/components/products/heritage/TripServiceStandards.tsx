import rhythm from "@/components/site/MarketingRhythm.module.css";
import Image from "next/image";
import styles from "./HeritageProduct.module.css";

const paths = {
  shield: "M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10ZM9 12l2 2 4-4",
  badge: "M9 13l-3 8 4-1 2 2 2-2 4 1-3-8M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z",
  speech: "M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-4A8.5 8.5 0 1 1 21 11.5ZM8 11h8m-8 4h5",
  landmark: "m3 8 9-5 9 5H3Zm2 12h14M7 8v9m5-9v9m5-9v9",
  headset: "M3 14v-2a9 9 0 0 1 18 0v2M3 14v4a2 2 0 0 0 2 2h3v-8H5a2 2 0 0 0-2 2Zm18 0v4a2 2 0 0 1-2 2h-3v-8h3a2 2 0 0 1 2 2Z",
  clipboard: "M8 5H5v16h14V5h-3M9 3h6v4H9zm-1 9 2 2 5-5m-7 9h8",
  compass: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm4-14-3 5-5 3 3-5 5-3Z",
  bus: "M5 17V6c0-2 3-3 7-3s7 1 7 3v11H5Zm0-6h14M7 17v3m10-3v3m-9-6h.01m8 0h.01",
  sparkle: "m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z",
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1",
  luggage: "M8 7V4h8v3M5 7h14v13H5zM9 10v7m6-7v7",
  train: "M5 5c0-2 3-2 7-2s7 0 7 2v11H5V5Zm0 5h14M9 16l-3 5m9-5 3 5m-9-8h.01m6 0h.01",
  check: "m5 12 4 4L19 6",
  cross: "m6 6 12 12M18 6 6 18",
};

export type ServiceItem = { icon: keyof typeof paths; title: string; description: string };

export function TripIcon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

export function TripServiceStandards({ id, kicker, title, introduction, label, items, note, photos, photoCaption }: {
  id: string;
  kicker: string;
  title: string;
  introduction: string;
  label: string;
  items: readonly ServiceItem[];
  note?: { title: string; description: string };
  photos?: readonly { src: string; alt: string }[];
  photoCaption?: string;
}) {
  return (
    <section id={id} className={rhythm.module} aria-labelledby={`${id}-title`}>
      <p className={styles.eyebrow}>{kicker}</p>
      <h2 className={styles.heading} id={`${id}-title`}>{title}</h2>
      <p className={styles.intro}>{introduction}</p>
      <div className={`${rhythm.body} ${styles.card}`}>
        <h3 className={styles.cardHeading}><TripIcon name="shield" />{label}</h3>
        <ul className={styles.standards}>
          {items.map(item => (
            <li key={item.title} className={styles.standard}>
              <span className={styles.iconTile}><TripIcon name={item.icon} /></span>
              <div><h4>{item.title}</h4><p>{item.description}</p></div>
            </li>
          ))}
        </ul>
        {note && <div className={styles.note}><h4>{note.title}</h4><p>{note.description}</p></div>}
      </div>
      {photos?.length ? <figure>
        <div className={styles.photoGrid}>
          {photos.map(photo => <div key={photo.src} className={styles.photo}>
            <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1280px) 215px, (min-width: 1024px) 18vw, (min-width: 768px) 23vw, 46vw" className="object-cover" />
          </div>)}
        </div>
        {photoCaption && <figcaption className={styles.photoCaption}>{photoCaption}</figcaption>}
      </figure> : null}
    </section>
  );
}

export function TripFeeColumn({ title, excluded = false, children }: { title: string; excluded?: boolean; children: readonly { label: string; text: string }[] }) {
  const icon = excluded ? "cross" : "check";
  return <div className={excluded ? styles.excluded : undefined}>
    <h3 className={styles.markHeading}><TripIcon name={icon} />{title}</h3>
    <ul>{children.map(item => <li key={item.label}>
      <TripIcon name={icon} />
      <div><strong>{item.label}</strong><p>{item.text}</p></div>
    </li>)}</ul>
  </div>;
}
