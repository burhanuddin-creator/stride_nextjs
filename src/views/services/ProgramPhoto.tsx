import type { SiteImage } from '../../data/images';
import { Photo } from '../../components/ui/Photo';
import styles from './ProgramPage.module.css';

/**
 * Program-page photograph in a 3:2 frame with a discreet "Illustrative imagery" caption (the pictures are generated
 * illustrations, not photographs of Stride staff or patients). Lazy by default; pass `priority` only for the hero image.
 */
export function ProgramPhoto({
  image,
  sizes,
  priority,
  onDark,
  className,
}: {
  image: SiteImage;
  sizes: string;
  priority?: boolean;
  /** Caption colour for the teal hero. */
  onDark?: boolean;
  className?: string;
}) {
  return (
    <figure className={[styles.programPhoto, onDark ? styles.programPhotoOnDark : '', className].filter(Boolean).join(' ')}>
      <Photo image={image} className={styles.programPhotoFrame} sizes={sizes} priority={priority} />
      <figcaption className={styles.programPhotoCaption}>Illustrative imagery</figcaption>
    </figure>
  );
}
