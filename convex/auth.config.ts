import type { AuthConfig } from "convex/server";

// No persistent credential is issued to the seeding runner. The only code
// consuming this identity checks the repository, actor, event, workflow and
// ref claims before reading immutable published data.
export default {
  providers: [{
    type: "customJwt",
    issuer: "https://token.actions.githubusercontent.com",
    applicationID: "https://masjidly.com/convex/seed-production",
    jwks: "https://token.actions.githubusercontent.com/.well-known/jwks",
    algorithm: "RS256",
  }],
} satisfies AuthConfig;
