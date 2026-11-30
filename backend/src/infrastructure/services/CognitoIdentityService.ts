import { LambdaService } from "./LambdaService";

export class CognitoIdentityService {

    private lambda = new LambdaService();

    async obtenerToken(idUsuario: number) {
        throw new Error(
            "Utilizar el endpoint temporary-credentials"
        );
    }

    async obtenerCredencialesTemporales(idUsuario: number) {

        if (!idUsuario) {
            throw new Error("Usuario no autenticado");
        }

        const response = await this.lambda.invoke(
            process.env.LAMBDA_GET_CREDENTIALS ||
            "liveness-get-credentials",
            {
                userId: String(idUsuario)
            }
        );

        const credentials = response?.credentials;

        if (
            !credentials?.AccessKeyId ||
            !credentials?.SecretKey ||
            !credentials?.SessionToken
        ) {
            throw new Error(
                "Lambda no devolvió credenciales válidas"
            );
        }

        return {
            identityId: response.identityId,
            accessKeyId: credentials.AccessKeyId,
            secretAccessKey: credentials.SecretKey,
            sessionToken: credentials.SessionToken,
            expiration: credentials.Expiration,
            region: "us-east-1"
        };
    }
}
