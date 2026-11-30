import bcrypt from "bcrypt";
import { UserRepository } from "../../domain/repositories/UserRepository";

export interface RegisterUserInput {
    nombre: string;
    apellido: string;
    correo: string;
    password: string;
}

export interface RegisterUserResult {
    id_usuario: number;
    nombre: string;
    apellido: string;
    correo: string;
}

export class RegisterUser {
    constructor(
        private readonly userRepository: UserRepository
    ) {}

    async execute(input: RegisterUserInput): Promise<RegisterUserResult> {
        const nombre = input.nombre?.trim();
        const apellido = input.apellido?.trim();
        const correo = input.correo?.trim().toLowerCase();
        const password = input.password;

        if (!nombre || !apellido || !correo || !password) {
            throw new Error("Todos los campos son obligatorios");
        }

        const existingUser = await this.userRepository.findByEmail(correo);

        if (existingUser) {
            throw new Error("El correo ya está registrado");
        }

        const password_hash = await bcrypt.hash(password, 10);

        const id_usuario = await this.userRepository.create({
            nombre,
            apellido,
            correo,
            password_hash
        });

        return {
            id_usuario,
            nombre,
            apellido,
            correo
        };
    }
}
