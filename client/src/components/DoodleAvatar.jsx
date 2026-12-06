import { useMemo } from 'react';
import { generateDoodleAvatar } from '../utils/avatar';

export const DoodleAvatar = ({
  style = 'croodles',
  seed = 'LinkOps',
  alt = 'User doodle avatar',
  className = 'w-8 h-8 rounded-xl',
}) => {
  const src = useMemo(
    () => generateDoodleAvatar(style, seed),
    [style, seed]
  );

  return (
    <img
      src={src}
      alt={alt}
      className={`object-cover border border-[#DBE0EB]/25 bg-[#DBE0EB] shrink-0 ${className}`}
    />
  );
};
