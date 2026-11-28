"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  suscribirseASesion,
  obtenerSesionGuardada,
  obtenerSesionEnServidor,
  UsuarioSesion,
} from "../../components/session";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const sesionGuardada = useSyncExternalStore(
    suscribirseASesion,
    obtenerSesionGuardada,
    obtenerSesionEnServidor
  );

  let usuario: UsuarioSesion | null = null;

  try {
    usuario = sesionGuardada
      ? JSON.parse(sesionGuardada)
      : null;
  } catch {
    usuario = null;
  }

  const autenticado = usuario !== null;
  const esAdmin = usuario?.rol === "admin";

  useEffect(() => {
    const sesion = obtenerSesionGuardada();

    if (!sesion) {
      router.replace("/login");
    } else if (!autenticado || !esAdmin) {
      router.replace("/");
    }
  }, [autenticado, esAdmin, router]);

  if (!esAdmin) return null;

  return <>{children}</>;
}