"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductoCard from "../../components/ProductoCard";
import { listarProductos, Producto } from "../../services/catalogoService";
import { tokenValido } from "../../components/session";

export default function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [requiereSesion, setRequiereSesion] = useState(false);

  useEffect(() => {
    async function cargarProductos() {
      if (!tokenValido()) {
        setRequiereSesion(true);
        setCargando(false);
        return;
      }

      try {
        const datos = await listarProductos();
        setProductos(datos);
      } catch {
        setError("No se pudieron cargar los productos.");
      } finally {
        setCargando(false);
      }
    }

    cargarProductos();
  }, []);

  return (
    <main className="container py-5">
      <div className="text-center mb-5">
        <h1 className="fw-bold mb-3">Nuestros productos</h1>

        <p className="text-secondary">
          Encuentra productos y servicios para hacer de tu celebración
          un momento inolvidable.
        </p>
      </div>

      {requiereSesion && (
        <div className="alert alert-info text-center">
          <p>Debes iniciar sesión para consultar los productos.</p>
          <Link href="/login" className="btn btn-dark">
            Iniciar sesión
          </Link>
        </div>
      )}

      {cargando && (
        <p className="text-center">Cargando productos...</p>
      )}

      {error && (
        <div className="alert alert-danger text-center">
          {error}
        </div>
      )}

      <div className="row g-4">
        {productos.map((producto) => (
          <div
            key={producto.id}
            className="col-12 col-md-6 col-lg-4"
          >
            <ProductoCard
              id={producto.id}
              nombre={producto.nombre}
              descripcion={producto.descripcion}
              precio={producto.precio}
            />
          </div>
        ))}
      </div>

      {!cargando && !error && !requiereSesion && productos.length === 0 && (
        <div className="alert alert-info text-center mt-4">
          No hay productos disponibles.
        </div>
      )}
    </main>
  );
}