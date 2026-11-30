import { Response } from "express";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { pool } from "../../infrastructure/database/mysql";
import { AuthRequest } from "../middleware/authMiddleware";

interface RolRow extends RowDataPacket {
    rol: "ADMINISTRADOR" | "CENSISTA";
}

export class CensoController {

    private obtenerRol = async (
        idUsuario: number
    ): Promise<string | null> => {
        const [rows] = await pool.query<RolRow[]>(
            "SELECT rol FROM usuarios WHERE id_usuario = ? LIMIT 1",
            [idUsuario]
        );

        return rows.length ? rows[0].rol : null;
    };

    registrar = async (req: AuthRequest, res: Response): Promise<void> => {
        try {
            const idUsuario = req.idUsuario;

            if (!idUsuario) {
                res.status(401).json({ message: "No autorizado" });
                return;
            }

            const rol = await this.obtenerRol(idUsuario);

            if (rol !== "CENSISTA") {
                res.status(403).json({
                    message: "Solo los censistas pueden registrar censos"
                });
                return;
            }

            const {
                nombre,
                apellido,
                total_miembros,
                cantidad_televisiones,
                latitud,
                longitud
            } = req.body ?? {};

            const miembros = Number(total_miembros);
            const televisiones = Number(cantidad_televisiones);
            const lat = Number(latitud);
            const lon = Number(longitud);

            if (
                typeof nombre !== "string" ||
                !nombre.trim() ||
                nombre.trim().length > 100 ||
                typeof apellido !== "string" ||
                !apellido.trim() ||
                apellido.trim().length > 100 ||
                total_miembros === null ||
                total_miembros === undefined ||
                !Number.isSafeInteger(miembros) ||
                miembros < 1 ||
                cantidad_televisiones === null ||
                cantidad_televisiones === undefined ||
                !Number.isSafeInteger(televisiones) ||
                televisiones < 0 ||
                latitud === null ||
                latitud === undefined ||
                longitud === null ||
                longitud === undefined ||
                !Number.isFinite(lat) ||
                !Number.isFinite(lon) ||
                lat < -90 ||
                lat > 90 ||
                lon < -180 ||
                lon > 180
            ) {
                res.status(400).json({
                    message: "Datos del censo inválidos"
                });
                return;
            }

            const [result] = await pool.execute<ResultSetHeader>(
                `INSERT INTO censos (
                    nombre, apellido, total_miembros,
                    cantidad_televisiones, latitud, longitud,
                    tipo_registro, id_censista
                ) VALUES (?, ?, ?, ?, ?, ?, 'MANUAL', ?)`,
                [
                    nombre.trim(),
                    apellido.trim(),
                    miembros,
                    televisiones,
                    lat,
                    lon,
                    idUsuario
                ]
            );

            res.status(201).json({
                message: "Censo registrado correctamente",
                id_censo: result.insertId
            });

        } catch (error) {
            console.error("Error registrando censo:", error);
            res.status(500).json({
                message: "Error al registrar el censo"
            });
        }
    };

    listar = async (req: AuthRequest, res: Response): Promise<void> => {
        try {
            const idUsuario = req.idUsuario;

            if (!idUsuario) {
                res.status(401).json({ message: "No autorizado" });
                return;
            }

            const rol = await this.obtenerRol(idUsuario);

            if (rol !== "ADMINISTRADOR") {
                res.status(403).json({
                    message: "Solo los administradores pueden consultar censos"
                });
                return;
            }

            const [rows] = await pool.query<RowDataPacket[]>(
                `SELECT
                    id_censo, nombre, apellido,
                    total_miembros, cantidad_televisiones,
                    latitud, longitud, tipo_registro,
                    id_censista, fecha_registro
                 FROM censos
                 ORDER BY id_censo DESC`
            );

            res.status(200).json({
                message: "ok",
                body: rows
            });

        } catch (error) {
            console.error("Error consultando censos:", error);
            res.status(500).json({
                message: "Error al consultar los censos"
            });
        }
    };
}
