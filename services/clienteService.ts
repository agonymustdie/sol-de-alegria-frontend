import { apiFetch, ApiError } from "../lib/api";

export type Cliente = {
  idCliente: number;
  nombreCompleto: string;
  email: string;
  telefono: string | null;
  rut: string | null;
  comuna: string | null;
  activo: boolean;
};

type DatosCliente = {
  nombreCompleto: string;
  email: string;
  telefono: string;
  rut?: string | null;
  comuna?: string | null;
  activo?: boolean;
};

export async function buscarClientePorCorreo(
  correo: string
): Promise<Cliente | null> {
  try {
    return await apiFetch<Cliente>(
      `/clientes/correo/${encodeURIComponent(correo)}`
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export function crearCliente(cliente: DatosCliente) {
  return apiFetch<Cliente>("/clientes", {
    method: "POST",
    body: JSON.stringify(cliente),
  });
}

export function actualizarCliente(
  id: number,
  cliente: DatosCliente
) {
  return apiFetch<Cliente>(`/clientes/${id}`, {
    method: "PUT",
    body: JSON.stringify(cliente),
  });
}

export async function guardarCliente(cliente: DatosCliente) {
  const existente = await buscarClientePorCorreo(cliente.email);

  if (existente) {
    return actualizarCliente(existente.idCliente, {
      ...existente,
      ...cliente,
    });
  }

  return crearCliente(cliente);
}