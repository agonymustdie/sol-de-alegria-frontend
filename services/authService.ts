import { apiFetch } from "../lib/api";

export type AuthResponse = {
  token: string;
  tipoToken: string;
  correo: string;
  rol: string;
};

export function iniciarSesion(correo: string, password: string) {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ correo, password }),
  });
}

export function registrarUsuario(
  nombre: string,
  correo: string,
  password: string
) {
  return apiFetch("/auth/registrar", {
    method: "POST",
    body: JSON.stringify({ nombre, correo, password }),
  });
}