import React, { useState } from 'react'

const ERROR_IMG_SRC =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg=='

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackComponent?: React.ReactNode;
}

export function ImageWithFallback(props: ImageWithFallbackProps) {
  const [didError, setDidError] = useState(false)

  const handleError = () => {
    setDidError(true)
  }

  const { src, alt, style, className, fallbackComponent, ...rest } = props

  // Filter out any other custom props that shouldn't go to DOM
  const validImageProps = Object.keys(rest).reduce((validProps, key) => {
    // Only include standard HTML img attributes
    const validImgAttributes = [
      'id', 'title', 'role', 'tabIndex', 'draggable', 'hidden',
      'width', 'height', 'crossOrigin', 'decoding', 'loading',
      'referrerPolicy', 'sizes', 'srcSet', 'useMap',
      'onClick', 'onLoad', 'onError', 'onAbort', 'onCanPlay',
      'onCanPlayThrough', 'onDurationChange', 'onEmptied', 'onEncrypted',
      'onEnded', 'onLoadedData', 'onLoadedMetadata', 'onLoadStart',
      'onPause', 'onPlay', 'onPlaying', 'onProgress', 'onRateChange',
      'onSeeked', 'onSeeking', 'onStalled', 'onSuspend', 'onTimeUpdate',
      'onVolumeChange', 'onWaiting', 'onMouseEnter', 'onMouseLeave',
      'onMouseMove', 'onMouseOut', 'onMouseOver', 'onMouseDown',
      'onMouseUp', 'onKeyDown', 'onKeyPress', 'onKeyUp', 'onFocus',
      'onBlur', 'onChange', 'onInput', 'onSubmit', 'onReset',
      'onTouchStart', 'onTouchMove', 'onTouchEnd', 'onTouchCancel'
    ];
    
    if (validImgAttributes.includes(key) || key.startsWith('data-') || key.startsWith('aria-')) {
      validProps[key] = rest[key];
    }
    return validProps;
  }, {} as Record<string, any>);

  return didError ? (
    fallbackComponent ? (
      <div className={className} style={style}>
        {fallbackComponent}
      </div>
    ) : (
      <div
        className={`inline-block bg-gray-100 text-center align-middle ${className ?? ''}`}
        style={style}
      >
        <div className="flex items-center justify-center w-full h-full">
          <img 
            src={ERROR_IMG_SRC} 
            alt="Error loading image" 
            {...validImageProps}
            data-original-url={src} 
          />
        </div>
      </div>
    )
  ) : (
    <img 
      src={src} 
      alt={alt} 
      className={className} 
      style={style} 
      {...validImageProps}
      onError={handleError} 
    />
  )
}
