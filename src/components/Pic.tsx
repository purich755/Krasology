import { M, srcset, fallback } from '@/lib/asset';

type Props = {
  k: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  style?: React.CSSProperties;
};

// <picture> с AVIF и WebP; размеры из манифеста, чтобы не было сдвигов вёрстки
export default function Pic({ k, alt, sizes, className, imgClassName, priority, style }: Props) {
  const m = M[k];
  return (
    <picture className={className} style={style}>
      <source type="image/avif" srcSet={srcset(k, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcset(k, 'webp')} sizes={sizes} />
      <img
        src={fallback(k)}
        alt={alt}
        width={m.w}
        height={m.h}
        className={imgClassName}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        {...(priority ? { fetchPriority: 'high' as const } : {})}
        draggable={false}
      />
    </picture>
  );
}
