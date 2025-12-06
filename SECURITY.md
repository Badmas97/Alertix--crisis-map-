# Security Policy

## Reporting Security Vulnerabilities

**Do not** open public GitHub issues for security vulnerabilities.

Instead:
1. Email security concerns to: [security email if provided]
2. Include description, steps to reproduce, and potential impact
3. Allow time for review and patch before disclosure

## Security Best Practices

### For Users

- Keep your browser and extensions updated
- Enable location permission only when needed
- Don't share sensitive crisis information
- Report suspicious activity

### For Developers

- Never commit sensitive data (API keys, passwords)
- Use environment variables for secrets
- Validate all user inputs
- Use parameterized queries to prevent SQL injection
- Keep dependencies updated: `npm audit fix`
- Follow OWASP guidelines

### Code Security

- Input validation on all forms
- Output encoding to prevent XSS
- CSRF protection for state-changing operations
- Rate limiting on API endpoints
- Secure headers (HTTPS, CSP, X-Frame-Options)

### Database Security

- Row-level security (RLS) policies
- Parameterized queries (using Neon client)
- Regular backups
- Encryption at rest and in transit
- Minimal privilege access

### Infrastructure Security

- All data encrypted in transit (HTTPS)
- Environment variables for sensitive config
- Regular security audits
- Dependency scanning
- Access control and authentication

## Compliance

- GDPR: User data privacy
- Data retention: Old reports auto-expire
- Logging: Activity audit trails
- Incident response: Security incident protocols

## Updates

Security patches released as soon as possible. Users should:
- Update regularly
- Review release notes for security fixes
- Report issues promptly

## Security Headers

Alertrix includes:
- Content-Security-Policy
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Strict-Transport-Security

## Contact

For security inquiries: [security contact if provided]

Thank you for helping keep Alertrix secure!
