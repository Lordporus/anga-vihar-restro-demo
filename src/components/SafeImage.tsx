import React, { useState } from 'react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  fallbackSrc?: string;
  referrerPolicy?: any;
}

export default function SafeImage({ 
  src, 
  alt = '', 
  className = '', 
  containerClassName = '',
  fallbackSrc = 'https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  ...props 
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleError = () => {
    console.warn(`[IMAGE_FAILED] Failed to load image: ${src}, falling back to placeholder.`);
    setHasError(true);
  };

  const handleLoad = () => {
    if (!isLoaded) {
      console.log(`[IMAGE_LOADED] loaded: ${src}`);
      setIsLoaded(true);
    }
  };

  return (
    <div className={`relative w-full h-full ${containerClassName}`}>
      {/* Skeleton loader overlay */}
      {!isLoaded && (
        <div className={`absolute inset-0 bg-white/5 animate-pulse z-0`} />
      )}
      <img
        src={hasError ? fallbackSrc : src}
        alt={alt}
        loading="lazy"
        className={`${className} ${isLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
        onError={handleError}
        onLoad={handleLoad}
        {...props}
      />
    </div>
  );
}
