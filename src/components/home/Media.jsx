import { asset } from '../../content/asset';

// A picture box. Without an image it draws the outlined placeholder from the
// design, so the layout holds its shape while the artwork is being made.
export default function Media({ image, alt = '', className = '', eager = false }) {
  return (
    <div className={`media ${className}`}>
      {image && <img src={asset(image)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />}
    </div>
  );
}
