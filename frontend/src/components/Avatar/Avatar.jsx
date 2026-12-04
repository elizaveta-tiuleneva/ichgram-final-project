import { useState } from 'react';
import defaultAvatar from '../../assets/icons/default-avatar.png';
import styles from './Avatar.module.scss';

function Avatar({
  src,
  alt = 'User avatar',
  size = 24,
  className = '',
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  const imageSrc =
    src && failedSrc !== src ? src : defaultAvatar;

  return (
    <img
      className={`${styles.avatar} ${className}`}
      src={imageSrc}
      alt={alt}
      style={{
        width: size,
        height: size,
      }}
      onError={() => setFailedSrc(src)}
    />
  );
}

export default Avatar;