import {
  CognitoIdentityClient,
  GetOpenIdTokenForDeveloperIdentityCommand,
  GetCredentialsForIdentityCommand
} from "@aws-sdk/client-cognito-identity";

const client = new CognitoIdentityClient({
  region: "us-east-1"
});

export const handler = async (event) => {
  try {
      const userId = event.userId;

      if (!userId) {
          return {
              statusCode: 400,
              body: JSON.stringify({
                  message: "userId es obligatorio"
              })
          };
      }

      const identity = await client.send(
          new GetOpenIdTokenForDeveloperIdentityCommand({
              IdentityPoolId: process.env.IDENTITY_POOL_ID,
              Logins: {
                  [process.env.DEVELOPER_PROVIDER]: userId
              }
          })
      );

      const result = await client.send(
          new GetCredentialsForIdentityCommand({
              IdentityId: identity.IdentityId,
              Logins: {
                  "cognito-identity.amazonaws.com": identity.Token
              }
          })
      );

      return {
          statusCode: 200,
          body: JSON.stringify({
              identityId: identity.IdentityId,
              credentials: result.Credentials
          })
      };

  } catch (error) {
      console.error(error.name);

      return {
          statusCode: 500,
          body: JSON.stringify({
              message: "Error al obtener credenciales"
          })
      };
  }
};