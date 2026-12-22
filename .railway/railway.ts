import { defineRailway, github, project, service } from "railway/iac";
// This repository manages only its own resources in the environment. Other
// repositories export their own partial name.
// See https://docs.railway.com/infrastructure-as-code#multi-repo-projects
export const partial = "investment-simulation-website";
export default defineRailway(() => {
  const investmentSimulationWebsite = service("investment-simulation-website", {
    source: github("stand7hotmail-byte/investment-simulation-website", { branch: "main", checkSuites: false }),
    build: { buildEnvironment: "V3", builder: "DOCKERFILE", dockerfilePath: "./backend/Dockerfile" },
    start: "sh -c 'uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}'",
    healthcheck: "/api/health",
    healthcheckTimeout: 60,
    replicas: { "us-east4-eqdc4a": 1 },
    env: {
      CORS_ORIGINS: "https://investment-simulation-website.vercel.app",
    },
  });

  return project("investment-simulation-website", {
    variables: { managed: true },
    resources: [investmentSimulationWebsite],
  });
});
