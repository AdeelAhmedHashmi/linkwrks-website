# Data Protection Policy

**Effective Date:** 1 January 2026 · **Last Updated:** 28 March 2026 · **Classification:** Public

This Data Protection Policy ("Policy") outlines the principles, responsibilities, and technical measures by which LinkWrks ensures the lawful, fair, and secure processing of personal data in accordance with the Prevention of Electronic Crimes Act 2016 (PECA), Pakistan's Personal Data Protection Bill, and internationally recognized frameworks including GDPR principles.

## 1. Scope

This Policy applies to:

- All personal data processed by LinkWrks in connection with the Platform;
- All employees, contractors, and third-party processors who handle personal data on behalf of LinkWrks;
- Data subjects including registered users, job applicants, and visitors to the Platform.

## 2. Data Protection Principles

LinkWrks adheres to the following data protection principles:

- **Lawfulness, Fairness, and Transparency:** We process data on a valid legal basis and are transparent about how we use it.
- **Purpose Limitation:** Data is collected for specified, explicit purposes and not processed in ways incompatible with those purposes.
- **Data Minimisation:** We collect only the data that is necessary for the stated purpose.
- **Accuracy:** We take reasonable steps to keep personal data accurate and up to date.
- **Storage Limitation:** We retain data only as long as necessary per our retention schedule.
- **Integrity and Confidentiality:** We protect data against unauthorized access, loss, or destruction using appropriate security measures.
- **Accountability:** We maintain records of processing activities and can demonstrate compliance.

## 3. Roles and Responsibilities

### 3.1 Data Protection Officer (DPO)

LinkWrks has appointed a Data Protection Officer responsible for overseeing compliance with this Policy and applicable data protection law. The DPO can be contacted at **dpo@linkwrks.com**.

### 3.2 All Staff

All LinkWrks employees and contractors who handle personal data are required to complete data protection training annually, follow the Acceptable Use Policy, and report suspected data breaches immediately to the DPO.

### 3.3 Third-Party Processors

All third-party processors are subject to binding Data Processing Agreements (DPAs) that require compliance with this Policy and applicable law. We conduct due diligence on processors before onboarding and review DPAs at least annually.

## 4. Processing Lawfulness

LinkWrks documents the legal basis for each category of processing in its Records of Processing Activities (ROPA), maintained by the DPO. No personal data is processed without an identified legal basis. Where consent is the basis, it must be freely given, specific, informed, and unambiguous.

## 5. Data Subject Rights Management

We have established processes to handle data subject requests within statutory timeframes:

- Requests are acknowledged within 3 business days;
- Responses are provided within 30 calendar days;
- Extensions of up to 60 additional days are permitted for complex requests, with notice to the data subject;
- Identity verification is performed before fulfilling requests to prevent unauthorized disclosure.

## 6. Technical and Organizational Security Measures

### 6.1 Technical Controls

- AES-256 encryption for all data at rest
- TLS 1.3 for all data in transit
- Hashing of passwords with bcrypt (minimum cost factor 12)
- Firestore security rules enforcing least-privilege data access
- Cloudflare WAF and DDoS protection at the network layer
- Automated vulnerability scanning and dependency auditing

### 6.2 Organizational Controls

- Role-based access control (RBAC) for all internal systems
- Mandatory multi-factor authentication for all staff accessing production systems
- Quarterly access reviews and prompt de-provisioning on role change
- Annual third-party penetration testing with remediation tracking
- Background checks for employees with access to sensitive personal data

## 7. Data Breach Response

In the event of a suspected or confirmed personal data breach:

1. The incident is reported to the DPO within 1 hour of discovery;
2. An assessment is completed within 24 hours to determine scope and risk;
3. Regulatory authorities are notified within 72 hours where required;
4. Affected data subjects are notified without undue delay where the breach poses a high risk;
5. A post-incident review is conducted within 14 days with lessons-learned documentation.

## 8. Cross-Border Data Transfers

Where personal data is transferred outside Pakistan to third-party cloud or service providers, LinkWrks ensures adequate protections are in place, such as Standard Contractual Clauses, adequacy decisions, or binding corporate rules. A register of all international transfers is maintained by the DPO.

## 9. Data Protection by Design and Default

LinkWrks embeds privacy and data protection considerations into all new products, features, and processes from the outset. Privacy Impact Assessments (PIAs) are conducted for any feature that introduces new or significantly changed processing of personal data. The default configuration of all products minimizes data collection and maximizes privacy.

## 10. Review and Updates

This Policy is reviewed annually by the DPO and updated as necessary to reflect changes in law, technology, or business practice. The current version is always available at linkwrks.com/data-protection.
