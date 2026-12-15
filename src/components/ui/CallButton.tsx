import { Phone } from 'lucide-react';
import { phoneHref, site } from '../../config/site';
import { ButtonAnchor } from './Button';

/** "Call Stride" click-to-call button (tel:+16308283322). The accessible name includes the number. */
export function CallButton({
  variant = 'outline',
  size,
  className,
  fullWidth,
}: {
  variant?: 'primary' | 'outline' | 'clay' | 'light' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  fullWidth?: boolean;
}) {
  return (
    <ButtonAnchor
      href={phoneHref}
      newTab={false}
      variant={variant}
      size={size}
      arrow={false}
      icon={<Phone size={18} strokeWidth={2} />}
      className={className}
      fullWidth={fullWidth}
      aria-label={`Call Stride at ${site.phone}`}
    >
      Call Stride
    </ButtonAnchor>
  );
}
