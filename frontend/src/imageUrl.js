const API_URL = import.meta.env.VITE_API_URL;

// En la BD se guarda la ruta (/uploads/xxx.jpg); aquí se arma la URL completa.
// Las URLs externas antiguas (https://...) se siguen mostrando tal cual.
export const imageUrl = (image) =>
  !image ? "" : /^https?:\/\//i.test(image) ? image : `${API_URL}${image}`;
