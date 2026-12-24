# Security policy

## Reporting a vulnerability

Please do not publish exploit details, credentials, or personal data in a public issue. Contact the repository owner privately through GitHub and include the affected area, impact, and steps to reproduce. Allow time for a fix before sharing technical details publicly.

## Secret handling

- Store database URLs, session secrets, 2FA encryption keys, SMS credentials, SMTP passwords, and market-provider tokens in local environment files or a deployment secret manager.
- Commit only blank or clearly fake examples. Never add `.env`, `.env.production`, database dumps, customer exports, or uploaded private files.
- Treat every credential that has appeared in a public commit, archive, screenshot, or log as compromised. Revoke or rotate it at the provider, then review access logs.
- Keep admin accounts unique, use strong passwords, and enroll TOTP 2FA. Do not enable a shared demo admin account on an Internet-facing deployment.

## Supported deployment

This project is maintained as a portfolio and business-site codebase. Deploy only the current `main` branch after reviewing its environment configuration and database migrations. Production secrets must be injected by the deployment platform and must not be stored in frontend build variables.
