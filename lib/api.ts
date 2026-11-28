export class ApiError extends Error {
  constructor(
    public status: number,
    mensaje: string
  ) {
    super(mensaje);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`/api/v1${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const mensaje = await response.text();

    throw new ApiError(
      response.status,
      mensaje || `Error ${response.status}`
    );
  }

  const contenido = await response.text();

  return contenido ? JSON.parse(contenido) : (undefined as T);
}