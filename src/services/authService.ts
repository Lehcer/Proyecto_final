
const API_URL = 'https://api.aplicacionesweb2026.com';

export interface LoginBody {
  login: boolean;
  id_usuario?: number;
  nombre?: string;
  apellido?: string;
  correo?: string;
  rol?: string;
  token?: string;
}

interface LoginResponse {
  standardResponse: {
    httpCode: number;
    message: string;
  };
  body: LoginBody;
}

export async function login(
  correo: string,
  password: string
): Promise<LoginBody> {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ correo, password }),
  });

  if (!response.ok) {
    throw new Error('Correo o contraseña incorrectos');
  }

  const data: LoginResponse = await response.json();

  if (!data.body?.login || !data.body.token) {
    throw new Error('No se pudo iniciar sesión');
  }

  return data.body;
}
