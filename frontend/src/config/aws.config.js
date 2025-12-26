import { Amplify } from "aws-amplify";

Amplify.configure({
  Auth: {
    Cognito: {
      identityPoolId: "us-east-1:9bf974b4-939b-4e3c-ac07-b77662b57c93",

      allowGuestAccess: true,
    },
  },
});
