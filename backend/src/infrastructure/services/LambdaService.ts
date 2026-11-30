import {
    LambdaClient,
    InvokeCommand
} from "@aws-sdk/client-lambda";

export class LambdaService {

    private client = new LambdaClient({
        region: process.env.AWS_REGION || "us-east-1"
    });

    async invoke(
        functionName: string,
        payload: object = {}
    ): Promise<any> {

        const response = await this.client.send(
            new InvokeCommand({
                FunctionName: functionName,
                InvocationType: "RequestResponse",
                Payload: Buffer.from(JSON.stringify(payload))
            })
        );

        const raw = Buffer.from(
            response.Payload || []
        ).toString("utf8");

        if (response.FunctionError) {
            throw new Error("Error de ejecución Lambda");
        }

        const result = JSON.parse(raw);

        if (result.statusCode >= 400) {
            throw new Error(
                `Lambda devolvió HTTP ${result.statusCode}`
            );
        }

        if (typeof result.body === "string") {
            try {
                return JSON.parse(result.body);
            } catch {
                return result.body;
            }
        }

        return result.body ?? result;
    }
}
