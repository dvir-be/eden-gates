export function ResponsiveImage({ src, ...props }) {
  const variants = [480, 880, 1440].map(width => src.replace('.jpg', `-${width}.webp ${width}w`));
  return <img src={src} srcSet={variants.join(', ')}
    sizes={props.width / props.height > 1.5 ? '100vw' : '(max-width: 900px) 100vw, 600px'}
    {...props} />;
}
