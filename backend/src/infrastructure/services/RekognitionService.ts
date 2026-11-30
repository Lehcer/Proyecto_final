import { LambdaService } from "./LambdaService";

export class RekognitionService {

    private lambda = new LambdaService();

    async createSession(): Promise<string> {

        const response = await this.lambda.invoke(
            process.env.LAMBDA_GET_SESSION ||
            "liveness-get-session-id"
        );

        const sessionId =
            typeof response === "string"
                ? response
                : response?.sessionId;

        if (!sessionId) {
            throw new Error("Lambda no devolvió un SessionId");
        }

        return sessionId;
    }

    async getSessionResults(sessionId: string) {

        const response = await this.lambda.invoke(
            process.env.LAMBDA_GET_RESULTS ||
            "liveness-get-results",
            {
                sessionId,
                queryStringParameters: { sessionId }
            }
        );

        return {
            status: response.status ?? response.Status ?? "UNKNOWN",
            confidence: response.confidence ?? response.Confidence ?? null,
            referenceImageBase64:
                response.referenceImageBase64 ?? null
        };
    }
}
