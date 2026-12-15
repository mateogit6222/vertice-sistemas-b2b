import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

const schema = a.schema({
  DiagnosticLead: a
    .model({
      company: a.string().required(),
      email: a.string().required(),
      plan: a.string().required(),
      processDescription: a.string().required(),
      estimatedMonthlySavingsEur: a.integer(),
      status: a.enum(['NUEVO', 'CONTACTADO', 'CERRADO']),
    })
    .authorization((allow) => [allow.publicApiKey()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'apiKey',
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
    },
  },
});
