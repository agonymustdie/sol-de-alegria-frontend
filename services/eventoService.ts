import { apiFetch } from "../lib/api";

export type DatosEvento = {
  idCliente: number;
  idPack: number;
  fechaEvento: string;
  horaInicio: string;
  duracionHoras: number;
  direccion: string;
  comuna: string;
  cantidadAdultos: number;
  cantidadNinos: number;
  restriccionesAlimentarias?: string;
};

export type Evento = DatosEvento & {
  idEvento: number;
  estadoEvento: string;
};

type EventosResponse = {
  _embedded?: {
    eventoList?: Evento[];
  };
};

export function crearEvento(evento: DatosEvento) {
  return apiFetch<Evento>("/eventos", {
    method: "POST",
    body: JSON.stringify(evento),
  });
}

export async function listarEventos(): Promise<Evento[]> {
  const respuesta = await apiFetch<EventosResponse>("/eventos");

  return respuesta._embedded?.eventoList || [];
}

export function obtenerEvento(id: number) {
  return apiFetch<Evento>(`/eventos/${id}`);
}

export function actualizarEvento(id: number, evento: Evento) {
  return apiFetch<Evento>(`/eventos/${id}`, {
    method: "PUT",
    body: JSON.stringify(evento),
  });
}

export function eliminarEvento(id: number) {
  return apiFetch<void>(`/eventos/${id}`, {
    method: "DELETE",
  });
}