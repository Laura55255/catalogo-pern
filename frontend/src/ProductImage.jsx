import { useState } from "react";
import { imageUrl } from "./imageUrl.js";

// COR03: imagen de respaldo cuando la del producto no existe o no carga
// (URL rota, archivo borrado del servidor, sin conexión, etc.)
export const FALLBACK_IMAGE = "/placeholder.svg";

export default function ProductImage({ src, alt, className = "" }) {
  const url = imageUrl(src) || FALLBACK_IMAGE;
  // Se guarda QUÉ url falló: si el producto cambia de imagen se vuelve a intentar
  const [failedUrl, setFailedUrl] = useState(null);
  const showFallback = failedUrl === url;

  return (
    <img
      className={`product-img ${showFallback ? "is-fallback" : ""} ${className}`}
      src={showFallback ? FALLBACK_IMAGE : url}
      alt={alt}
      loading="lazy"
      onError={() => setFailedUrl(url)}
    />
  );
}
