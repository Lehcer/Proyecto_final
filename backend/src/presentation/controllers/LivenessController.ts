import { Response } from "express";
import { RowDataPacket } from "mysql2";
import { AuthRequest } from "../middleware/authMiddleware";
import { CreateLivenessSession } from "../../application/usecases/CreateLivenessSession";
import { RekognitionService } from "../../infrastructure/services/RekognitionService";
import { CognitoIdentityService } from "../../infrastructure/services/CognitoIdentityService";
import { pool } from "../../infrastructure/database/mysql";

export class LivenessController {

    constructor(
        private readonly createLivenessSession: CreateLivenessSession,
        private readonly rekognitionService: RekognitionService
    ) {}

    crearSesion = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {

        try {
            if (!req.idUsuario) {
                res.status(401).json({
                    message: "Usuario no autenticado"
                });
                return;
            }

            const sessionId =
                await this.createLivenessSession.execute();

            await pool.execute(
                `INSERT INTO liveness_sessions
                (session_id, id_usuario)
                VALUES (?, ?)`,
                [sessionId, req.idUsuario]
            );

            res.status(200).json({
                standardResponse: {
                    httpCode: 200,
                    message: "Sesion creada correctamente"
                },
                body: { sessionId }
            });

        } catch (error) {
            console.error("Error al crear sesion:", error);

            res.status(500).json({
                standardResponse: {
                    httpCode: 500,
                    message: "No se pudo crear la sesion"
                },
                body: null
            });
        }
    };

    obtenerResultado = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {

        try {
            const sessionId = req.params.sessionId;

            if (typeof sessionId !== "string" || !sessionId.trim()) {
                res.status(400).json({
                    message: "SessionId invalido"
                });
                return;
            }

            if (!req.idUsuario) {
                res.status(401).json({
                    message: "Usuario no autenticado"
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
                await this.rekognitionService
                    .getSessionResults(sessionId);

            res.setHeader("Cache-Control", "no-store");

            res.status(200).json({
                standardResponse: {
                    httpCode: 200,
                    message: "Resultado consultado correctamente"
                },
                body: resultado
            });

        } catch (error) {
            console.error("Error al consultar resultado:", error);

            res.status(500).json({
                standardResponse: {
                    httpCode: 500,
                    message: "No se pudo consultar el resultado"
                },
                body: null
            });
        }
    };

    obtenerTokenCognito = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {

        res.status(410).json({
            message: "Utilizar /api/liveness/temporary-credentials"
        });
    };

    obtenerCredencialesTemporales = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {

        try {
            if (!req.idUsuario) {
                res.status(401).json({
                    message: "Usuario no autenticado"
                });
                return;
            }

            const cognito = new CognitoIdentityService();

            const credenciales =
                await cognito.obtenerCredencialesTemporales(
                    req.idUsuario
                );

            res.setHeader("Cache-Control", "no-store");

            res.status(200).json({
                standardResponse: {
                    httpCode: 200,
                    message: "Credenciales generadas correctamente"
                },
                body: credenciales
            });

        } catch (error) {
            console.error("Error Cognito:", error);

            res.status(500).json({
                standardResponse: {
                    httpCode: 500,
                    message: "No se pudieron generar credenciales"
                },
                body: null
            });
        }
    };
}
