const API_URL = 'https://api.aplicacionesweb2026.com/api';

export interface LivenessCredentials {
  identityId: string;
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken: string;
  expiration: string;
  region: string;
}

export interface LivenessResult {
  status: string;
  confidence: number | null;
  referenceImageBase64: string | null;
}

export interface ComparisonResult {
  status: string;
  confidence: number;
  similarity: number;
  matched: boolean;
  approved: boolean;
}

async function request<T>(
  endpoint: string,
  token: string,
  method = 'GET',
  body?: object
): Promise<T> {

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.standardResponse?.message ||
      data?.message ||
      `Error del servidor (${response.status})`
    );
  }

  return data.body as T;
}

export async function crearSesion(token: string) {
  return request<{ sessionId: string }>(
    '/liveness/session',
    token,
    'POST'
  );
}

export async function obtenerCredenciales(token: string) {
  return request<LivenessCredentials>(
    '/liveness/temporary-credentials',
    token
  );
}

export async function obtenerResultado(
  token: string,
  sessionId: string
) {
  return request<LivenessResult>(
    `/liveness/session/${encodeURIComponent(sessionId)}/results`,
    token
  );
}

export async function compararRostros(
  token: string,
  sessionId: string,
  baseImage: string
) {
  return request<ComparisonResult>(
    '/liveness/compare',
    token,
    'POST',
    {
      sessionId,
      baseImage
    }
  );
}