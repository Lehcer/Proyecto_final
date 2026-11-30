import { Response } from "express";
import { pool } from "../../infrastructure/database/mysql";
import { AuthRequest } from "../middleware/authMiddleware";
import { ResultSetHeader, RowDataPacket } from "mysql2";

export class LocationController {

    registrar = async (req: AuthRequest, res: Response): Promise<void> => {
        try {
            const idUsuario = req.idUsuario;
            const { nombre, descripcion, latitud, longitud } = req.body;

            if (
                !idUsuario ||
                typeof nombre !== "string" ||
                !nombre.trim() ||
                typeof descripcion !== "string" ||
                typeof latitud !== "number" ||
                typeof longitud !== "number" ||
                !Number.isFinite(latitud) ||
                !Number.isFinite(longitud) ||
                latitud < -90 || latitud > 90 ||
                longitud < -180 || longitud > 180
            ) {
                res.status(400).json({ message: "Datos de ubicación inválidos" });
                return;
            }

            const [result] = await pool.execute<ResultSetHeader>(
                `INSERT INTO ubicaciones
                 (id_usuario, nombre, descripcion, latitud, longitud)
                 VALUES (?, ?, ?, ?, ?)`,
                [idUsuario, nombre.trim(), descripcion, latitud, longitud]
            );

            res.status(201).json({
                id: result.insertId,
                nombre: nombre.trim(),
                descripcion,
                latitud,
                longitud
            });

        } catch (error) {
            console.error("Error al guardar ubicación:", error);
            res.status(500).json({ message: "Error al guardar ubicación" });
        }
    };

    listar = async (req: AuthRequest, res: Response): Promise<void> => {
        try {
            const [rows] = await pool.execute<RowDataPacket[]>(
                `SELECT id, nombre, descripcion, latitud, longitud, createdAt
                 FROM ubicaciones
                 WHERE id_usuario = ?
                 ORDER BY id DESC`,
                [req.idUsuario!]
            );

            res.status(200).json(rows);

        } catch (error) {
            console.error("Error al listar ubicaciones:", error);
            res.status(500).json({ message: "Error al consultar ubicaciones" });
        }
    };
}
