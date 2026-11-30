import { Request, Response } from "express";
import { LoginUser } from "../../application/usecases/LoginUser";
import { RegisterUser } from "../../application/usecases/RegisterUser";

export class AuthController {

    constructor(
        private readonly registerUser: RegisterUser,
        private readonly loginUser: LoginUser
    ) {}

    register = async (req: Request, res: Response): Promise<void> => {
        try {
            const result = await this.registerUser.execute(req.body);

            res.status(201).json({
                standardResponse: {
                    httpCode: 201,
                    message: "created"
                },
                body: result
            });

        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Error al registrar usuario";

            const status =
                message === "El correo ya está registrado"
                    ? 409
                    : 400;

            res.status(status).json({
                standardResponse: {
                    httpCode: status,
                    message
                },
                body: null
            });
        }
    };

    login = async (req: Request, res: Response): Promise<void> => {
        try {
            const result = await this.loginUser.execute(req.body);

            res.status(200).json({
                standardResponse: {
                    httpCode: 200,
                    message: "ok"
                },
                body: result
            });

        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Error al iniciar sesión";

            const status =
                message === "Credenciales incorrectas"
                    ? 401
                    : 400;

            res.status(status).json({
                standardResponse: {
                    httpCode: status,
                    message: status === 401 ? "unauthorized" : message
                },
                body: {
                    login: false
                }
            });
        }
    };
}
