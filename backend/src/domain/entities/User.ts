export type RolUsuario = "ADMINISTRADOR" | "CENSISTA";

export interface User {
    id_usuario?: number;
    nombre: string;
    apellido: string;
    correo: string;
    password_hash: string;
    rol?: RolUsuario;
}
