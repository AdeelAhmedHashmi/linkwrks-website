# Security Practices

LinkWrks is built with security as a core principle across the entire platform — from account creation to payment release. This document outlines the key security practices we employ and what you can do to keep your account safe.

## Platform Security Architecture

### Network Layer

All LinkWrks traffic is proxied through **Cloudflare** which provides:

- **TLS 1.3** encryption for every connection
- **HTTP/3 (QUIC)** for improved performance and security
- **DDoS protection** and traffic scrubbing at the edge
- **Web Application Firewall (WAF)** blocking common attack patterns (OWASP Top 10)

Security headers returned on all responses:

```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; ...
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

### Data Encryption

| Layer | Method |
|-------|--------|
| Data in transit | TLS 1.3 |
| Data at rest (database) | AES-256 (Firebase Encryption) |
| Message content | End-to-end encryption (E2EE) |
| Passwords | bcrypt, cost factor 12 |
| Payment data | Tokenized via PCI-DSS processor |

### Authentication

- **JWT tokens** with short expiry (15 minutes access token, 7-day refresh token)
- Refresh tokens are rotated on each use (rotation-based refresh)
- Tokens are stored in `httpOnly` cookies to prevent XSS access
- All sessions invalidated on password change

## Account Security Best Practices

### Use a Strong Password

Your password should be:
- At least 12 characters long
- A mix of uppercase, lowercase, numbers, and symbols
- **Not** reused from other services
- Changed immediately if you suspect compromise

### Enable Two-Factor Authentication (2FA)

1. Go to **Settings → Security → Two-Factor Authentication**
2. Choose **Authenticator App** (Google Authenticator, Authy, or 1Password)
3. Scan the QR code and verify
4. Store your backup codes securely — these recover access if your device is lost

> 2FA is **mandatory** for contract signing and payment withdrawals even if not enabled for login.

### Recognize Phishing

LinkWrks will **never**:
- Ask for your password via email or chat
- Ask you to click a login link from a social media message
- Request payment outside the Platform

If you receive a suspicious message claiming to be from LinkWrks, report it to **security@linkwrks.com**.

### Keep Your Contact Info Updated

An up-to-date email and phone number ensures you can always recover your account and receive security alerts.

## Secure Payments

### Escrow System

All project payments flow through an escrow system:

1. Client funds escrow before work begins
2. Funds are held securely by our payment processor
3. Funds release **only** when a milestone is approved or via dispute resolution
4. Professionals never receive payment from clients directly — always via the platform

**Never accept off-platform payments.** Doing so voids our protections and violates your agreement with LinkWrks.

### Fraud Signals

Our fraud detection system monitors for:
- Unusual login locations or device changes
- Rapid bid submissions from new accounts
- Payment velocity anomalies
- Account takeover patterns

Suspicious activity triggers an automatic account hold and user notification.

## Reporting a Security Issue

If you discover a security vulnerability in the LinkWrks platform, please report it responsibly:

- Email: **security@linkwrks.com**
- Subject line: `[SECURITY] <brief description>`
- Include steps to reproduce, impact assessment, and your contact details

We will acknowledge reports within 24 hours and aim to resolve critical issues within 72 hours. We do not currently run a public bug bounty program, but we recognize responsible disclosures in our security acknowledgements.

**Do not** publicly disclose security issues before we have had an opportunity to investigate and remediate.

---

> **Related:** [Data Protection Policy](/data-protection.html) · [Privacy Policy](/privacy.html)
