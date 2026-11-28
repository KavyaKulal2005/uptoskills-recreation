import React from 'react';

interface BrandLogoProps {
  className?: string;
  priority?: boolean;
}

/** The supplied UpToSkills wordmark, kept at its original aspect ratio. */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', priority = false }) => (
  <img
    src="/brand/uptoskills-logo.png"
    alt="UpToSkills — Let's Make Freshers Employable!"
    className={`block h-auto object-contain ${className}`}
    width={230}
    height={58}
    loading={priority ? 'eager' : 'lazy'}
    fetchPriority={priority ? 'high' : 'auto'}
    decoding="async"
  />
);
