import { Response } from "express";
import { RowDataPacket } from "mysql2";
import { AuthRequest } from "../middleware/authMiddleware";
import { FaceComparisonService } from "../../infrastructure/services/FaceComparisonService";
import { RekognitionService } from "../../infrastructure/services/RekognitionService";
import { pool } from "../../infrastructure/database/mysql";

export class FaceComparisonController {

    private comparison = new FaceComparisonService();
    private rekognition = new RekognitionService();

    comparar = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {

        res.setHeader("Cache-Control", "no-store");

        try {

            if (!req.idUsuario) {
                res.status(401).json({
                    message: "Usuario no autenticado"
                });
                return;
            }

            const { sessionId, baseImage } = req.body ?? {};

            if (
                typeof sessionId !== "string" ||
                typeof baseImage !== "string" ||
                !sessionId.trim() ||
                !baseImage.trim() ||
                baseImage.length > 1000000
            ) {
                res.status(400).json({
                    message: "Sesion o fotografia invalida"
                });
                return;
            }

            const [rows] = await pool.execute<RowDataPacket[]>(
                `SELECT session_id
                 FROM liveness_sessions
                 WHERE session_id = ?
                 AND id_usuario = ?`,
                [sessionId, req.idUsuario]
            );

            if (rows.length === 0) {
                res.status(404).json({
                    message: "Sesion no encontrada"
                });
                return;
            }

            const resultado =
                await this.rekognition.getSessionResults(sessionId);

            if (
                resultado.status !== "SUCCEEDED" ||
                typeof resultado.confidence !== "number" ||
                !Number.isFinite(resultado.confidence) ||
                resultado.confidence < 90
            ) {
                res.status(422).json({
                    message: "Prueba de vida no aprobada"
                });
                return;
            }

            if (!resultado.referenceImageBase64) {
                res.status(422).json({
                    message: "AWS no devolvio la imagen de referencia"
                });
                return;
            }

            const comparacion =
                await this.comparison.compareFaces(
                    baseImage,
                    resultado.referenceImageBase64
                );

            res.status(200).json({
                standardResponse: {
                    httpCode: 200,
                    message: "Comparacion realizada correctamente"
                },
                body: {
                    status: resultado.status,
                    confidence: resultado.confidence,
                    similarity: comparacion.similarity,
                    matched: comparacion.matched,
                    approved: comparacion.matched
                }
            });

        } catch (error) {

            console.error(
                "Error en comparacion facial:",
                error instanceof Error ? error.name : "UnknownError"
            );

            res.status(500).json({
                standardResponse: {
                    httpCode: 500,
                    message: "No se pudo realizar la comparacion facial"
                },
                body: null
            });
        }
    };
}
