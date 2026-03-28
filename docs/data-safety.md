# Data Safety Overview

**Effective Date:** 1 January 2026 · **Last Updated:** 28 March 2026

This page provides a plain-language summary of the data LinkWrks collects, how it is used, how it is secured, and what controls you have over it. For the full technical and legal details, see our [Privacy Policy](#privacy-policy) and [Data Protection Policy](#data-protection).

## Data Collection Summary

| Data Type | Collected? | Purpose | Shared with Third Parties? |
|-----------|-----------|---------|---------------------------|
| Name & email address | Yes | Account creation, authentication, communication | No (except email service provider) |
| Phone number | Yes | Account verification, 2FA | No |
| Government ID / verification docs | Yes (optional for clients) | Identity verification via SCO pipeline | Yes — SCO verification partner only |
| Professional profile & portfolio | Yes | Marketplace visibility, matching | Publicly visible to platform users |
| Payment information | Yes (tokenized) | Payment processing, escrow management | Yes — PCI-DSS payment processor only |
| Messages and file attachments | Yes | Communication facilitation, dispute resolution | No |
| Usage & analytics data | Yes (anonymized) | Product improvement, bug detection | No (aggregated only) |
| Device & IP data | Yes | Security, fraud prevention | No |
| Precise GPS location | No | N/A | N/A |
| Contacts or call logs | No | N/A | N/A |
| Advertising identifiers | No | N/A | N/A |

## Security Practices

| Security Measure | Implemented? | Details |
|-----------------|-------------|---------|
| Data encrypted in transit | ✓ Yes | TLS 1.3 on all connections via Cloudflare |
| Data encrypted at rest | ✓ Yes | AES-256 for all stored data (Firebase encrypted storage) |
| End-to-end encrypted messaging | ✓ Yes | Conversation content encrypted; only sender and recipient can read |
| Password hashing | ✓ Yes | bcrypt with cost factor 12; plaintext passwords never stored |
| Two-factor authentication | ✓ Yes | Optional for login; mandatory for financial actions |
| Regular security audits | ✓ Yes | Annual third-party penetration testing |
| DDoS protection | ✓ Yes | Cloudflare Magic Transit and WAF |

## Your Privacy Controls

You have direct control over your data through your account settings and by contacting us:

- **Download your data:** Request a complete export of all data we hold about you — available in JSON format within 7 business days.
- **Delete your account:** Permanently delete your account and associated data (subject to legal retention requirements) via Settings → Account → Delete Account.
- **Opt out of marketing:** Unsubscribe from marketing emails at any time via the unsubscribe link in any email or your account notification settings.
- **Manage cookie preferences:** Adjust non-essential cookies at any time in Settings → Privacy.
- **Edit or update profile data:** All profile information is editable at any time via your profile dashboard.

## Children's Data

LinkWrks does not knowingly collect or solicit personal information from anyone under the age of 18. If you believe we have received information from a minor, please contact us immediately at **privacy@linkwrks.com** and we will promptly delete the information.

## Contact for Data Safety Concerns

If you have questions or concerns about data safety on the LinkWrks platform, contact us:

- Email: **privacy@linkwrks.com**
- Data Protection Officer: **dpo@linkwrks.com**
- Response time: within 3 business days
