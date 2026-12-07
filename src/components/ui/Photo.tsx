import type { SiteImage } from '../../data/images';
import styles from './Photo.module.css';

interface Props {
  image: SiteImage;
  className?: string;
  imgClassName?: string;
  /** CSS object-position for intentional cropping (falls back to the image's default position). */
  position?: string;
  /** Rendered width hint for responsive candidates, e.g. "(min-width: 900px) 48vw, 100vw". */
  sizes?: string;
  /** Above-the-fold image: load eagerly with high fetch priority instead of lazily. */
  priority?: boolean;
  /** Media query where the layout hides this photo. Skip its network request there. */
  hiddenWhen?: string;
}

export function Photo({ image, className, imgClassName, position, sizes = '100vw', priority, hiddenWhen }: Props) {
  const objectPosition = position ?? image.position;
  const img = (
    <img
      className={[styles.img, imgClassName].filter(Boolean).join(' ')}
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      style={objectPosition ? { objectPosition } : undefined}
    />
  );

  return (
    <figure className={[styles.figure, className].filter(Boolean).join(' ')}>
      {image.webpSrcSet || hiddenWhen ? (
        <picture className={styles.picture}>
          {hiddenWhen && <source media={hiddenWhen} srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" />}
          {image.webpSrcSet && <source type="image/webp" srcSet={image.webpSrcSet} sizes={sizes} />}
          {img}
        </picture>
      ) : (
        img
      )}
    </figure>
  );
}
