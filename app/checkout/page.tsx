"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { guardarCliente } from "../../services/clienteService";
import { obtenerSesionGuardada } from "../../components/session";

type ProductoCarrito = {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
};

export default function CheckoutPage() {
  const router = useRouter();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [comuna, setComuna] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [carrito, setCarrito] = useState<ProductoCarrito[]>([]);

  useEffect(() => {
    const sesion = obtenerSesionGuardada();

    if (!sesion) {
      router.replace("/login");
      return;
    }

    const usuario = JSON.parse(sesion);

    setNombre(usuario.nombre);
    setCorreo(usuario.correo);

    const guardados = localStorage.getItem("carrito");

    if (guardados) {
      setCarrito(JSON.parse(guardados));
    }
  }, [router]);

  const total = carrito.reduce(
    (suma, producto) => suma + producto.precio * producto.cantidad,
    0
  );

  async function confirmarCompra(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !nombre.trim() ||
      !correo.trim() ||
      !telefono.trim() ||
      !direccion.trim() ||
      !comuna.trim()
    ) {
      alert("Debes completar todos los campos");
      return;
    }

    if (!correo.includes("@")) {
      alert("Ingresa un correo válido");
      return;
    }

    if (carrito.length === 0) {
      alert("Tu carrito está vacío");
      return;
    }

    setGuardando(true);

    try {
      const cliente = await guardarCliente({
        nombreCompleto: nombre.trim(),
        email: correo.trim().toLowerCase(),
        telefono: telefono.trim(),
        comuna: comuna.trim(),
      });

      sessionStorage.setItem(
        "datosEvento",
        JSON.stringify({
          idCliente: cliente.idCliente,
          direccion: direccion.trim(),
          comuna: comuna.trim(),
        })
      );

      router.push("/checkout/evento");
    } catch {
      alert("No se pudieron guardar los datos del cliente.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="container py-5">
      <h1 className="fw-bold mb-3">Finalizar compra</h1>

      <p className="text-secondary mb-4">
        Completa tus datos para preparar tu solicitud.
      </p>

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <form
            onSubmit={confirmarCompra}
            className="card border-0 shadow-sm p-4"
          >
            <h2 className="fs-5 fw-bold mb-4">
              Datos del cliente
            </h2>

            <div className="mb-3">
              <label htmlFor="nombre" className="form-label">
                Nombre completo
              </label>

              <input
                id="nombre"
                type="text"
                className="form-control"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="correo" className="form-label">
                Correo electrónico
              </label>

              <input
                id="correo"
                type="email"
                className="form-control"
                value={correo}
                readOnly
              />
            </div>

            <div className="mb-3">
              <label htmlFor="telefono" className="form-label">
                Teléfono
              </label>

              <input
                id="telefono"
                type="tel"
                className="form-control"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="direccion" className="form-label">
                Dirección
              </label>

              <input
                id="direccion"
                type="text"
                className="form-control"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label htmlFor="comuna" className="form-label">
                Comuna
              </label>

              <input
                id="comuna"
                type="text"
                className="form-control"
                value={comuna}
                onChange={(e) => setComuna(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-warning"
              disabled={carrito.length === 0 || guardando}
            >
              {guardando ? "Guardando..." : "Continuar"}
            </button>
          </form>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="fs-5 fw-bold mb-4">
                Resumen del pedido
              </h2>

              {carrito.length === 0 ? (
                <p className="text-secondary">
                  No tienes productos en el carrito.
                </p>
              ) : (
                carrito.map((producto) => (
                  <div
                    key={producto.id}
                    className="d-flex justify-content-between gap-3 mb-3"
                  >
                    <span>
                      {producto.nombre} x {producto.cantidad}
                    </span>

                    <span>
                      ${(producto.precio * producto.cantidad).toLocaleString("es-CL")}
                    </span>
                  </div>
                ))
              )}

              <hr />

              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Total</span>
                <span>${total.toLocaleString("es-CL")}</span>
              </div>

              <Link
                href="/carrito"
                className="btn btn-outline-dark w-100 mt-4"
              >
                Volver al carrito
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}