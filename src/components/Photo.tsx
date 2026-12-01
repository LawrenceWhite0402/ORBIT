import { useState } from 'react'

export function Photo({
  src,
  className = '',
  alt = '',
  loading = 'lazy',
}: {
  src?: string
  className?: string
  alt?: string
  loading?: 'lazy' | 'eager'
}) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div
        className={`bg-[var(--color-stage-soft)] ${className}`}
        role="img"
        aria-label={alt || '图片未能显示'}
      />
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      className={className}
      onError={() => setFailed(true)}
    />
  )
}
