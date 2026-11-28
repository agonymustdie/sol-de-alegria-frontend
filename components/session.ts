export type UsuarioSesion = {
  nombre: string;
  correo: string;
  rol?: "admin" | "usuario";
};

const eventoSesion = "sesion-actualizada";

export function suscribirseASesion(notificar: () => void) {
  window.addEventListener("storage", notificar);
  window.addEventListener(eventoSesion, notificar);

  return () => {
    window.removeEventListener("storage", notificar);
    window.removeEventListener(eventoSesion, notificar);
  };
}

export function tokenValido() {
  if (typeof window === "undefined") return false;

  const token = localStorage.getItem("token");

  if (!token) return false;

  try {
    const contenido = token.split(".")[1];
    const payload = JSON.parse(
      atob(contenido.replace(/-/g, "+").replace(/_/g, "/"))
    );

    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export function obtenerSesionGuardada() {
  if (!tokenValido()) return null;

  return localStorage.getItem("sesion");
}

export function obtenerSesionEnServidor() {
  return null;
}

export function guardarSesion(sesion: UsuarioSesion) {
  localStorage.setItem("sesion", JSON.stringify(sesion));
  window.dispatchEvent(new Event(eventoSesion));
}

export function cerrarSesionGuardada() {
  localStorage.removeItem("sesion");
  localStorage.removeItem("token");
  window.dispatchEvent(new Event(eventoSesion));
}