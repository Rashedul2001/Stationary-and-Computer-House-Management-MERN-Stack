import { useLayoutEffect, useRef, useState } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import { cn } from '@/lib/utils';

export function UserAvatar({
  src,
  alt = 'User',
  className,
  iconClassName = 'h-5 w-5 text-primary',
}) {
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [errorSrc, setErrorSrc] = useState(null);
  const imgRef = useRef(null);

  const hasValidSrc = Boolean(src) && errorSrc !== src;
  const isLoaded = hasValidSrc && loadedSrc === src;

  useLayoutEffect(() => {
    const img = imgRef.current;
    if (hasValidSrc && img && img.complete && img.naturalWidth > 0) {
      setLoadedSrc(src);
    }
  }, [src, hasValidSrc]);

  if (!hasValidSrc) {
    return <FaUserCircle className={cn('shrink-0', iconClassName)} />;
  }

  return (
    <span className={cn('relative inline-flex h-full w-full items-center justify-center overflow-hidden rounded-full', className)}>
      {!isLoaded && <span className="absolute inset-0 animate-pulse rounded-full bg-muted" aria-hidden="true" />}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        onLoad={() => setLoadedSrc(src)}
        onError={() => setErrorSrc(src)}
        className={cn(
          'h-full w-full object-cover transition-opacity duration-200',
          isLoaded ? 'opacity-100' : 'opacity-0'
        )}
      />
    </span>
  );
}
