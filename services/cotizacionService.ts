import { apiFetch } from "../lib/api";

export type DatosCotizacion = {
  idEvento: number;
  idCliente: number;
  subtotal: number;
  costoTraslado: number;
  costoPersonal: number;
  descuento: number;
  estadoCotizacion: string;
};

export type Cotizacion = DatosCotizacion & {
  idCotizacion: number;
  total: number;
  fechaGeneracion: string;
};

type CotizacionesResponse = {
  _embedded?: {
    cotizacionList?: Cotizacion[];
  };
};

export async function listarCotizaciones(): Promise<Cotizacion[]> {
  const respuesta =
    await apiFetch<CotizacionesResponse>("/cotizaciones");

  return respuesta._embedded?.cotizacionList || [];
}

export function crearCotizacion(cotizacion: DatosCotizacion) {
  return apiFetch<Cotizacion>("/cotizaciones", {
    method: "POST",
    body: JSON.stringify(cotizacion),
  });
}

export function actualizarCotizacion(
  id: number,
  cotizacion: DatosCotizacion
) {
  return apiFetch<Cotizacion>(`/cotizaciones/${id}`, {
    method: "PUT",
    body: JSON.stringify(cotizacion),
  });
}

export function eliminarCotizacion(id: number) {
  return apiFetch<void>(`/cotizaciones/${id}`, {
    method: "DELETE",
  });
}