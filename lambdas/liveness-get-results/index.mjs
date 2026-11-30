import {
    RekognitionClient,
    GetFaceLivenessSessionResultsCommand
  } from "@aws-sdk/client-rekognition";
  
  const client = new RekognitionClient({
    region: "us-east-1"
  });
  
  export const handler = async (event) => {
    try {
  
      const body = typeof event.body === "string"
        ? JSON.parse(event.body)
        : event.body || {};
  
      const sessionId =
        event.queryStringParameters?.sessionId ||
        body.sessionId ||
        event.sessionId;
  
      if (!sessionId) {
        return {
          statusCode: 400,
          body: JSON.stringify({
            message: "sessionId es obligatorio"
          })
        };
      }
  
      const command =
        new GetFaceLivenessSessionResultsCommand({
          SessionId: sessionId
        });
  
      const result = await client.send(command);
  
      const referenceImageBase64 =
        result.ReferenceImage?.Bytes?.length
          ? Buffer.from(
              result.ReferenceImage.Bytes
            ).toString("base64")
          : null;
  
      console.log({
        status: result.Status,
        confidence: result.Confidence,
        tieneImagen: Boolean(referenceImageBase64)
      });
  
      return {
        statusCode: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        },
        body: JSON.stringify({
          sessionId: result.SessionId,
          status: result.Status,
          confidence: result.Confidence ?? null,
          referenceImageBase64
        })
      };
  
    } catch (error) {
  
      console.error(error.name);
  
      return {
        statusCode: 500,
        body: JSON.stringify({
          message: "Error al consultar la sesion"
        })
      };
    }
  };