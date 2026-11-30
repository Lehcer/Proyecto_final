import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserRepository } from "../../domain/repositories/UserRepository";
import { RolUsuario } from "../../domain/entities/User";

export interface LoginUserInput {
    correo: string;
    password: string;
}

export interface LoginUserResult {
    login: boolean;
    id_usuario: number;
    nombre: string;
    apellido: string;
    correo: string;
    rol: RolUsuario;
    token: string;
}

export class LoginUser {
    constructor(
        private readonly userRepository: UserRepository
    ) {}

    async execute(input: LoginUserInput): Promise<LoginUserResult> {
        const correo = input.correo?.trim().toLowerCase();
        const password = input.password;

        if (!correo || !password) {
            throw new Error("Correo y contraseña son obligatorios");
        }

        const user = await this.userRepository.findByEmail(correo);

        if (!user) {
            throw new Error("Credenciales incorrectas");
        }

        const passwordValido = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordValido) {
            throw new Error("Credenciales incorrectas");
        }

        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET no configurado");
        }

        const rol: RolUsuario = user.rol ?? "CENSISTA";

        const token = jwt.sign(
            {
                id_usuario: user.id_usuario,
                rol
            },
            secret,
            { expiresIn: "24h" }
        );

        return {
            login: true,
            id_usuario: user.id_usuario!,
            nombre: user.nombre,
            apellido: user.apellido,
            correo: user.correo,
            rol,
            token
        };
    }
}
