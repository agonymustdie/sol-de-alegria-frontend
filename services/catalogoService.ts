import { apiFetch } from "../lib/api";

export type Producto = {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria?: string | null;
  activo?: boolean;
};

type ProductoBackend = {
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  categoria: string | null;
  precioUnitario: number;
  activo: boolean;
};

type ProductosResponse = {
  _embedded?: {
    productoList?: ProductoBackend[];
  };
};

type DatosProducto = Omit<Producto, "id">;

function adaptarProducto(producto: ProductoBackend): Producto {
  return {
    id: producto.idProducto,
    nombre: producto.nombre,
    descripcion: producto.descripcion || "",
    precio: producto.precioUnitario,
    categoria: producto.categoria,
    activo: producto.activo,
  };
}

function prepararProducto(producto: DatosProducto) {
  return {
    nombre: producto.nombre,
    descripcion: producto.descripcion,
    precioUnitario: producto.precio,
    categoria: producto.categoria ?? null,
    activo: producto.activo ?? true,
  };
}

export async function listarProductos(
  soloActivos = true
): Promise<Producto[]> {
  const respuesta = await apiFetch<ProductosResponse>("/productos");

  const productos = respuesta._embedded?.productoList || [];

  return productos
    .filter((producto) => !soloActivos || producto.activo)
    .map(adaptarProducto);
}

export async function obtenerProducto(id: number): Promise<Producto | null> {
  const producto = await apiFetch<ProductoBackend>(`/productos/${id}`);

  return producto.activo ? adaptarProducto(producto) : null;
}

export async function crearProducto(producto: DatosProducto) {
  const respuesta = await apiFetch<ProductoBackend>("/productos", {
    method: "POST",
    body: JSON.stringify(prepararProducto(producto)),
  });

  return adaptarProducto(respuesta);
}

export async function actualizarProducto(
  id: number,
  producto: DatosProducto
) {
  const respuesta = await apiFetch<ProductoBackend>(`/productos/${id}`, {
    method: "PUT",
    body: JSON.stringify(prepararProducto(producto)),
  });

  return adaptarProducto(respuesta);
}

export async function eliminarProducto(id: number) {
  return apiFetch<void>(`/productos/${id}`, {
    method: "DELETE",
  });
}

export type Pack = {
  idPack: number;
  idMinuta: number;
  idTematica: number;
  nombre: string;
  descripcion: string | null;
  precioBase: number;
  activo: boolean;
};

type PacksResponse = {
  _embedded?: {
    packServicioList?: Pack[];
  };
};

export async function listarPacks(): Promise<Pack[]> {
  const respuesta = await apiFetch<PacksResponse>("/packs");

  const packs = respuesta._embedded?.packServicioList || [];

  return packs.filter((pack) => pack.activo);
}