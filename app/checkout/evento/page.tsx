"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { listarPacks, Pack } from "../../../services/catalogoService";
import { crearEvento } from "../../../services/eventoService";
import { tokenValido } from "../../../components/session";

type DatosCliente = {
  idCliente: number;
  direccion: string;
  comuna: string;
};

export default function EventoPage() {
  const router = useRouter();

  const [cliente, setCliente] = useState<DatosCliente | null>(null);
  const [packs, setPacks] = useState<Pack[]>([]);
  const [idPack, setIdPack] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [duracion, setDuracion] = useState("4");
  const [adultos, setAdultos] = useState("0");
  const [ninos, setNinos] = useState("0");
  const [restricciones, setRestricciones] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarDatos() {
      if (!tokenValido()) {
        router.replace("/login");
        return;
      }

      const datos = sessionStorage.getItem("datosEvento");

      if (!datos) {
        router.replace("/checkout");
        return;
      }

      try {
        setCliente(JSON.parse(datos));

        const disponibles = await listarPacks();
        setPacks(disponibles);
      } catch {
        setError("No se pudieron cargar los datos del evento.");
      } finally {
        setCargando(false);
      }
    }

    cargarDatos();
  }, [router]);

  const packSeleccionado = packs.find(
    (pack) => pack.idPack === Number(idPack)
  );

  async function solicitarEvento(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!cliente || !packSeleccionado || !fecha || !hora) {
      alert("Debes completar todos los campos");
      return;
    }

    if (
      !Number.isInteger(Number(duracion)) ||
      Number(duracion) <= 0 ||
      !Number.isInteger(Number(adultos)) ||
      Number(adultos) < 0 ||
      !Number.isInteger(Number(ninos)) ||
      Number(ninos) < 0
    ) {
      alert("Revisa la duración y cantidad de invitados");
      return;
    }

    const fechaEvento = new Date(`${fecha}T${hora}`);

    if (fechaEvento <= new Date()) {
      alert("La fecha del evento debe ser futura");
      return;
    }

    setGuardando(true);

    try {
      await crearEvento({
        idCliente: cliente.idCliente,
        idPack: Number(idPack),
        fechaEvento: fecha,
        horaInicio: `${hora}:00`,
        duracionHoras: Number(duracion),
        direccion: cliente.direccion,
        comuna: cliente.comuna,
        cantidadAdultos: Number(adultos),
        cantidadNinos: Number(ninos),
        restriccionesAlimentarias: restricciones.trim(),
      });

      sessionStorage.removeItem("datosEvento");

      alert("Evento solicitado correctamente");

      router.replace("/");
    } catch {
      alert("No se pudo registrar el evento");
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return (
      <main className="container py-5">
        <p>Cargando packs disponibles...</p>
      </main>
    );
  }

  return (
    <main className="container py-5">
      <h1 className="fw-bold mb-3">Solicitar evento</h1>

      <p className="text-secondary mb-4">
        Completa los datos de tu celebración.
      </p>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <form
            onSubmit={solicitarEvento}
            className="card border-0 shadow-sm p-4"
          >
            <div className="mb-3">
              <label className="form-label">Pack de servicio</label>

              <select
                className="form-select"
                value={idPack}
                onChange={(e) => setIdPack(e.target.value)}
                required
              >
                <option value="">Selecciona un pack</option>

                {packs.map((pack) => (
                  <option key={pack.idPack} value={pack.idPack}>
                    {pack.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-6">
                <label className="form-label">Fecha</label>

                <input
                  type="date"
                  className="form-control"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  required
                />
              </div>

              <div className="col-6">
                <label className="form-label">Hora de inicio</label>

                <input
                  type="time"
                  className="form-control"
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Duración en horas</label>

              <input
                type="number"
                min="1"
                className="form-control"
                value={duracion}
                onChange={(e) => setDuracion(e.target.value)}
                required
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-6">
                <label className="form-label">Cantidad de adultos</label>

                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={adultos}
                  onChange={(e) => setAdultos(e.target.value)}
                  required
                />
              </div>

              <div className="col-6">
                <label className="form-label">Cantidad de niños</label>

                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={ninos}
                  onChange={(e) => setNinos(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label">
                Restricciones alimentarias
              </label>

              <textarea
                className="form-control"
                rows={3}
                maxLength={255}
                value={restricciones}
                onChange={(e) => setRestricciones(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-warning"
              disabled={guardando || packs.length === 0 || !!error}
            >
              {guardando ? "Guardando..." : "Solicitar evento"}
            </button>
          </form>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm p-4">
            <h2 className="fs-5 fw-bold mb-4">
              Resumen del evento
            </h2>

            <p>
              <strong>Dirección: </strong>
              {cliente?.direccion}
            </p>

            <p>
              <strong>Comuna: </strong>
              {cliente?.comuna}
            </p>

            <hr />

            {packSeleccionado ? (
              <>
                <h3 className="fs-5">
                  {packSeleccionado.nombre}
                </h3>

                <p className="text-secondary">
                  {packSeleccionado.descripcion}
                </p>

                <p className="fw-bold fs-4">
                  ${packSeleccionado.precioBase.toLocaleString("es-CL")}
                </p>
              </>
            ) : (
              <p className="text-secondary">
                Selecciona un pack de servicio.
              </p>
            )}

            <Link
              href="/checkout"
              className="btn btn-outline-dark"
            >
              Volver
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}