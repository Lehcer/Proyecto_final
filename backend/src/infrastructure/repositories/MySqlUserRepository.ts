import { ResultSetHeader, RowDataPacket } from "mysql2";
import { User, RolUsuario } from "../../domain/entities/User";
import { UserRepository } from "../../domain/repositories/UserRepository";
import { pool } from "../database/mysql";

interface UserRow extends RowDataPacket {
    id_usuario: number;
    nombre: string;
    apellido: string;
    correo: string;
    password_hash: string;
    rol: RolUsuario;
}

export class MySqlUserRepository implements UserRepository {

    async findByEmail(correo: string): Promise<User | null> {
        const [rows] = await pool.query<UserRow[]>(
            `
            SELECT
                id_usuario,
                nombre,
                apellido,
                correo,
                password_hash,
                rol
            FROM usuarios
            WHERE correo = ?
            LIMIT 1
            `,
            [correo]
        );

        return rows.length > 0 ? rows[0] : null;
    }

    async create(user: User): Promise<number> {
        const [result] = await pool.execute<ResultSetHeader>(
            `
            INSERT INTO usuarios (
                nombre,
                apellido,
                correo,
                password_hash,
                rol
            )
            VALUES (?, ?, ?, ?, 'CENSISTA')
            `,
            [
                user.nombre,
                user.apellido,
                user.correo,
                user.password_hash
            ]
        );

        return result.insertId;
    }

    async guardarFoto(
        idUsuario: number,
        foto: Buffer
    ): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>(
            `
            UPDATE usuarios
            SET foto_perfil = ?
            WHERE id_usuario = ?
            `,
            [foto, idUsuario]
        );

        return result.affectedRows > 0;
    }

    async obtenerFoto(idUsuario: number): Promise<Buffer | null> {
        const [rows] = await pool.query<
            (RowDataPacket & { foto_perfil: Buffer | null })[]
        >(
            `
            SELECT foto_perfil
            FROM usuarios
            WHERE id_usuario = ?
            LIMIT 1
            `,
            [idUsuario]
        );

        return rows.length > 0 ? rows[0].foto_perfil : null;
    }
}
