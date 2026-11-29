"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Evento,
  listarEventos,
  actualizarEvento,
} from "../../../services/eventoService";
import {
  Cotizacion,
  listarCotizaciones,
  crearCotizacion,
  actualizarCotizacion,
  eliminarCotizacion,
} from "../../../services/cotizacionService";

const ESTADOS_COTIZACION = ["PENDIENTE", "ENVIADA", "ACEPTADA", "RECHAZADA"];

export default function AdminPedidosPage() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [eventoSeleccionado, setEventoSeleccionado] =
    useState<Evento | null>(null);

  const [subtotal, setSubtotal] = useState("");
  const [traslado, setTraslado] = useState("0");
  const [personal, setPersonal] = useState("0");
  const [descuento, setDescuento] = useState("0");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    async function cargarDatos() {
      try {
        const [datosEventos, datosCotizaciones] = await Promise.all([
          listarEventos(),
          listarCotizaciones(),
        ]);

        setEventos(datosEventos);
        setCotizaciones(datosCotizaciones);
      } catch {
        setError("No se pudieron cargar los eventos y cotizaciones.");
      } finally {
        setCargando(false);
      }
    }

    cargarDatos();
  }, []);

  async function cambiarEstado(evento: Evento, nuevoEstado: string) {
    try {
      const actualizado = await actualizarEvento(evento.idEvento, {
        ...evento,
        estadoEvento: nuevoEstado,
      });

      setEventos((anteriores) =>
        anteriores.map((item) =>
          item.idEvento === evento.idEvento ? actualizado : item
        )
      );

      alert("Estado actualizado correctamente");
    } catch {
      alert("No se pudo actualizar el estado");
    }
  }

  async function cambiarEstadoCotizacion(
    cotizacion: Cotizacion,
    nuevoEstado: string
  ) {
    try {
      const actualizada = await actualizarCotizacion(
        cotizacion.idCotizacion,
        {
          idEvento: cotizacion.idEvento,
          idCliente: cotizacion.idCliente,
          subtotal: cotizacion.subtotal,
          costoTraslado: cotizacion.costoTraslado,
          costoPersonal: cotizacion.costoPersonal,
          descuento: cotizacion.descuento,
          estadoCotizacion: nuevoEstado,
        }
      );

      setCotizaciones((anteriores) =>
        anteriores.map((item) =>
          item.idCotizacion === cotizacion.idCotizacion
            ? actualizada
            : item
        )
      );

      alert("Estado de la cotización actualizado");
    } catch {
      alert("No se pudo actualizar la cotización");
    }
  }

  async function borrarCotizacion(cotizacion: Cotizacion) {
    if (
      !confirm(
        `¿Eliminar la cotización #${cotizacion.idCotizacion}?`
      )
    ) {
      return;
    }

    try {
      await eliminarCotizacion(cotizacion.idCotizacion);

      setCotizaciones((anteriores) =>
        anteriores.filter(
          (item) => item.idCotizacion !== cotizacion.idCotizacion
        )
      );
    } catch {
      alert("No se pudo eliminar la cotización");
    }
  }

  function abrirCotizacion(evento: Evento) {
    setEventoSeleccionado(evento);
    setSubtotal("");
    setTraslado("0");
    setPersonal("0");
    setDescuento("0");
  }

  const total =
    Number(subtotal) +
    Number(traslado) +
    Number(personal) -
    Number(descuento);

  async function generarCotizacion(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!eventoSeleccionado || !subtotal.trim()) {
      alert("Debes completar los campos obligatorios");
      return;
    }

    const valores = [
      Number(subtotal),
      Number(traslado),
      Number(personal),
      Number(descuento),
    ];

    if (
      valores.some(
        (valor) => !Number.isInteger(valor) || valor < 0
      ) ||
      total < 0
    ) {
      alert("Los montos ingresados no son válidos");
      return;
    }

    setGuardando(true);

    try {
      const nueva = await crearCotizacion({
        idEvento: eventoSeleccionado.idEvento,
        idCliente: eventoSeleccionado.idCliente,
        subtotal: Number(subtotal),
        costoTraslado: Number(traslado),
        costoPersonal: Number(personal),
        descuento: Number(descuento),
        estadoCotizacion: "PENDIENTE",
      });

      setCotizaciones((anteriores) => [
        ...anteriores,
        nueva,
      ]);

      setEventoSeleccionado(null);

      alert("Cotización generada correctamente");
    } catch {
      alert("No se pudo generar la cotización");
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return (
      <main className="container py-5">
        <p>Cargando eventos...</p>
      </main>
    );
  }

  return (
    <main className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h1 className="fw-bold mb-2">
          Administración de eventos
        </h1>

        <Link href="/admin" className="btn btn-dark">
          Volver
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="row g-4 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="fs-6 text-secondary">
                Total de eventos
              </h2>

              <p className="fs-2 fw-bold mb-0">
                {eventos.length}
              </p>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="fs-6 text-secondary">
                Eventos pendientes
              </h2>

              <p className="fs-2 fw-bold mb-0">
                {
                  eventos.filter(
                    (evento) => evento.estadoEvento === "PENDIENTE"
                  ).length
                }
              </p>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="fs-6 text-secondary">
                Cotizaciones generadas
              </h2>

              <p className="fs-2 fw-bold mb-0">
                {cotizaciones.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {eventos.length === 0 && !error && (
        <div className="card border-0 shadow-sm p-4 text-center">
          <p className="text-secondary mb-0">
            No hay eventos registrados.
          </p>
        </div>
      )}

      <div className="row g-4">
        {eventos.map((evento) => (
          <div key={evento.idEvento} className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-dark text-white p-3">
                <h2 className="fs-5 mb-0">
                  Evento #{evento.idEvento}
                </h2>
              </div>

              <div className="card-body p-4">
                <div className="row g-4">
                  <div className="col-12 col-lg-6">
                    <h3 className="fs-5 fw-bold mb-3">
                      Datos del evento
                    </h3>

                    <p>
                      <strong>Cliente:</strong> #{evento.idCliente}
                    </p>

                    <p>
                      <strong>Pack:</strong> #{evento.idPack}
                    </p>

                    <p>
                      <strong>Fecha:</strong> {evento.fechaEvento}
                    </p>

                    <p>
                      <strong>Hora:</strong> {evento.horaInicio}
                    </p>

                    <p>
                      <strong>Duración:</strong> {evento.duracionHoras} horas
                    </p>

                    <p>
                      <strong>Dirección:</strong> {evento.direccion}
                    </p>

                    <p>
                      <strong>Comuna:</strong> {evento.comuna}
                    </p>

                    <p>
                      <strong>Adultos:</strong> {evento.cantidadAdultos}
                    </p>

                    <p>
                      <strong>Niños:</strong> {evento.cantidadNinos}
                    </p>
                  </div>

                  <div className="col-12 col-lg-6">
                    <h3 className="fs-5 fw-bold mb-3">
                      Estado del evento
                    </h3>

                    <select
                      className="form-select mb-4"
                      value={evento.estadoEvento}
                      onChange={(e) =>
                        cambiarEstado(evento, e.target.value)
                      }
                    >
                      {Array.from(
                        new Set([
                          evento.estadoEvento,
                          "PENDIENTE",
                          "CONFIRMADO",
                          "FINALIZADO",
                          "CANCELADO",
                        ])
                      ).map((estado) => (
                        <option key={estado} value={estado}>
                          {estado}
                        </option>
                      ))}
                    </select>

                    <h3 className="fs-5 fw-bold mb-3">
                      Cotizaciones
                    </h3>

                    {cotizaciones
                      .filter(
                        (cotizacion) =>
                          cotizacion.idEvento === evento.idEvento
                      )
                      .map((cotizacion) => (
                        <div
                          key={cotizacion.idCotizacion}
                          className="border rounded p-3 mb-3"
                        >
                          <p>
                            <strong>Cotización:</strong>{" "}
                            #{cotizacion.idCotizacion}
                          </p>

                          <p>
                            <strong>Estado:</strong>{" "}
                            {cotizacion.estadoCotizacion}
                          </p>

                          <p className="fw-bold mb-0">
                            Total: $
                            {cotizacion.total.toLocaleString("es-CL")}
                          </p>
                        </div>
                      ))}

                    <button
                      className="btn btn-warning"
                      onClick={() => abrirCotizacion(evento)}
                    >
                      Generar cotización
                    </button>
                  </div>
                </div>

                {eventoSeleccionado?.idEvento === evento.idEvento && (
                  <form
                    onSubmit={generarCotizacion}
                    className="border-top mt-4 pt-4"
                  >
                    <h3 className="fs-5 fw-bold mb-4">
                      Nueva cotización
                    </h3>

                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label">
                          Subtotal
                        </label>

                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          value={subtotal}
                          onChange={(e) => setSubtotal(e.target.value)}
                          required
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label">
                          Costo de traslado
                        </label>

                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          value={traslado}
                          onChange={(e) => setTraslado(e.target.value)}
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label">
                          Costo de personal
                        </label>

                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          value={personal}
                          onChange={(e) => setPersonal(e.target.value)}
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label">
                          Descuento
                        </label>

                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          value={descuento}
                          onChange={(e) => setDescuento(e.target.value)}
                        />
                      </div>
                    </div>

                    <p className="fs-5 fw-bold mt-4">
                      Total: ${total.toLocaleString("es-CL")}
                    </p>

                    <div className="d-flex gap-2">
                      <button
                        type="submit"
                        className="btn btn-warning"
                        disabled={guardando}
                      >
                        {guardando
                          ? "Guardando..."
                          : "Guardar cotización"}
                      </button>

                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => setEventoSeleccionado(null)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <section className="mt-5">
        <h2 className="fs-3 fw-bold mb-4">
          Gestión de cotizaciones
        </h2>

        {cotizaciones.length === 0 ? (
          <div className="card border-0 shadow-sm p-4 text-center">
            <p className="text-secondary mb-0">
              No hay cotizaciones generadas.
            </p>
          </div>
        ) : (
          <div className="table-responsive shadow-sm rounded">
            <table className="table table-striped align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Evento</th>
                  <th>Subtotal</th>
                  <th>Traslado</th>
                  <th>Personal</th>
                  <th>Descuento</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {cotizaciones.map((cotizacion) => (
                  <tr key={cotizacion.idCotizacion}>
                    <td>#{cotizacion.idCotizacion}</td>
                    <td>#{cotizacion.idEvento}</td>
                    <td>${cotizacion.subtotal.toLocaleString("es-CL")}</td>
                    <td>${cotizacion.costoTraslado.toLocaleString("es-CL")}</td>
                    <td>${cotizacion.costoPersonal.toLocaleString("es-CL")}</td>
                    <td>${cotizacion.descuento.toLocaleString("es-CL")}</td>
                    <td className="fw-bold">
                      ${cotizacion.total.toLocaleString("es-CL")}
                    </td>
                    <td style={{ minWidth: 150 }}>
                      <select
                        className="form-select form-select-sm"
                        value={cotizacion.estadoCotizacion}
                        onChange={(e) =>
                          cambiarEstadoCotizacion(
                            cotizacion,
                            e.target.value
                          )
                        }
                      >
                        {Array.from(
                          new Set([
                            cotizacion.estadoCotizacion,
                            ...ESTADOS_COTIZACION,
                          ])
                        ).map((estado) => (
                          <option key={estado} value={estado}>
                            {estado}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => borrarCotizacion(cotizacion)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}