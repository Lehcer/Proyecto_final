
import { Response } from "express";
import { MySqlUserRepository } from "../../infrastructure/repositories/MySqlUserRepository";
import { AuthRequest } from "../middleware/authMiddleware";

export class ProfileController {

    private repository = new MySqlUserRepository();

    guardarFoto = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const idUsuario = req.idUsuario!;
            const foto = req.body.foto;

            if (
                typeof foto !== "string" ||
                foto.length === 0 ||
                foto.length > 3_000_000 ||
                !/^[A-Za-z0-9+/]+={0,2}$/.test(foto)
            ) {
                res.status(400).json({
                    message: "Fotografía inválida"
                });
                return;
            }

            const bytes = Buffer.from(foto, "base64");

            if (
                bytes.length === 0 ||
                bytes.length > 2_000_000 ||
                bytes[0] !== 0xFF ||
                bytes[1] !== 0xD8 ||
                bytes[2] !== 0xFF
            ) {
                res.status(400).json({
                    message: "Se requiere una imagen JPEG válida"
                });
                return;
            }

            const guardado = await this.repository.guardarFoto(
                idUsuario,
                bytes
            );

            if (!guardado) {
                res.status(404).json({
                    message: "Usuario no encontrado"
                });
                return;
            }

            res.status(200).json({
                message: "Fotografía guardada correctamente"
            });

        } catch {
            res.status(500).json({
                message: "Error al guardar fotografía"
            });
        }
    };

    obtenerFoto = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const foto = await this.repository.obtenerFoto(
                req.idUsuario!
            );

            res.status(200).json({
                foto: foto ? foto.toString("base64") : null
            });

        } catch {
            res.status(500).json({
                message: "Error al obtener fotografía"
            });
        }
    };
}



