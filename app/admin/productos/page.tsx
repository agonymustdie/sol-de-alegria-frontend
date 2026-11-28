"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Producto,
  listarProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto as eliminarProductoBackend,
} from "../../../services/catalogoService";

export default function AdminProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [idEditar, setIdEditar] = useState<number | null>(null);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    async function cargarProductos() {
      try {
        const datos = await listarProductos(false);
        setProductos(datos);
      } catch {
        alert("No se pudieron cargar los productos");
      } finally {
        setCargado(true);
      }
    }

    cargarProductos();
  }, []);

  async function agregarProducto(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!nombre.trim() || !descripcion.trim() || !precio) {
      alert("Debes completar todos los campos");
      return;
    }

    if (!Number.isInteger(Number(precio)) || Number(precio) <= 0) {
      alert("El precio debe ser un número entero mayor que cero");
      return;
    }

    try {
      if (idEditar !== null) {
        const existente = productos.find(
          (producto) => producto.id === idEditar
        );

        const actualizado = await actualizarProducto(idEditar, {
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          precio: Number(precio),
          categoria: existente?.categoria,
          activo: existente?.activo,
        });

        setProductos((anteriores) =>
          anteriores.map((producto) =>
            producto.id === idEditar ? actualizado : producto
          )
        );

        alert("Producto actualizado correctamente");
      } else {
        const nuevoProducto = await crearProducto({
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          precio: Number(precio),
          activo: true,
        });

        setProductos((anteriores) => [
          ...anteriores,
          nuevoProducto,
        ]);

        alert("Producto agregado correctamente");
      }

      cancelarEdicion();
    } catch {
      alert("No se pudo guardar el producto");
    }
  }

  async function eliminarProducto(id: number) {
    const confirmar = window.confirm(
      "¿Estás seguro de que deseas eliminar este producto?"
    );

    if (!confirmar) return;

    try {
      await eliminarProductoBackend(id);

      setProductos((anteriores) =>
        anteriores.filter((producto) => producto.id !== id)
      );

      if (idEditar === id) {
        cancelarEdicion();
      }

      alert("Producto eliminado correctamente");
    } catch {
      alert("No se pudo eliminar el producto");
    }
  }

  function editarProducto(id: number) {
    const producto = productos.find(
      (producto) => producto.id === id
    );

    if (producto) {
      setIdEditar(producto.id);
      setNombre(producto.nombre);
      setDescripcion(producto.descripcion);
      setPrecio(producto.precio.toString());
    }
  }

  function cancelarEdicion() {
    setIdEditar(null);
    setNombre("");
    setDescripcion("");
    setPrecio("");
  }

  if (!cargado) {
    return (
      <main className="container py-5">
        <p>Cargando productos...</p>
      </main>
    );
  }

  return (
    <main className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-2">
            Administración de productos
          </h1>
        </div>

        <Link href="/admin" className="btn btn-dark">
          Volver
        </Link>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="fs-6 text-secondary">
                Total de productos
              </h2>

              <p className="fs-2 fw-bold mb-0">
                {productos.length}
              </p>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="fs-6 text-secondary">
                Estado del catálogo
              </h2>

              <span className="badge bg-success">
                {productos.length > 0
                  ? "Con productos"
                  : "Sin productos"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="fs-5 fw-bold mb-4">
                {idEditar !== null
                  ? "Editar producto"
                  : "Agregar producto"}
              </h2>

              <form onSubmit={agregarProducto}>
                <div className="mb-3">
                  <label htmlFor="nombre" className="form-label">
                    Nombre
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
                  <label htmlFor="descripcion" className="form-label">
                    Descripción
                  </label>

                  <textarea
                    id="descripcion"
                    className="form-control"
                    rows={3}
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="precio" className="form-label">
                    Precio
                  </label>

                  <input
                    id="precio"
                    type="number"
                    min="1"
                    className="form-control"
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-warning w-100"
                >
                  {idEditar !== null
                    ? "Guardar cambios"
                    : "Agregar producto"}
                </button>

                {idEditar !== null && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100 mt-2"
                    onClick={cancelarEdicion}
                  >
                    Cancelar edición
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="fs-5 fw-bold mb-4">
                Lista de productos
              </h2>

              <div className="table-responsive">
                <table className="table table-striped table-hover align-middle">
                  <thead className="table-dark">
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Precio</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {productos.map((producto) => (
                      <tr key={producto.id}>
                        <td>{producto.id}</td>

                        <td>{producto.nombre}</td>

                        <td>
                          ${producto.precio.toLocaleString("es-CL")}
                        </td>

                        <td>
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm btn-warning"
                              onClick={() => editarProducto(producto.id)}
                            >
                              Editar
                            </button>

                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => eliminarProducto(producto.id)}
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {productos.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="text-center text-secondary"
                        >
                          No hay productos registrados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}