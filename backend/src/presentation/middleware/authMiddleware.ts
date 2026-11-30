
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

export interface AuthRequest extends Request {
    idUsuario?: number;
}

export const verificarToken = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): void => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        res.status(401).json({
            message: "Token requerido"
        });
        return;
    }

    try {
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET no configurado");
        }

        const decoded = jwt.verify(token, secret) as JwtPayload;
        const idUsuario = Number(decoded.id_usuario);

        if (!Number.isSafeInteger(idUsuario) || idUsuario <= 0) {
            res.status(401).json({
                message: "Token inválido"
            });
            return;
        }

        req.idUsuario = idUsuario;
        next();

    } catch {
        res.status(401).json({
            message: "Token inválido o expirado"
        });
    }
};

