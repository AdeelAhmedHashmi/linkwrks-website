const fs = require('fs');
const path = require('path');

const files = {
  'public/docs/project-workflow.md': [
    [/Payment released/gi, 'Next milestone'],
    [/Fund the first milestone in escrow/gi, 'Approve and activate the first milestone'],
    [/Milestones are the unit of work and payment on LinkWrks\./gi, 'Milestones divide your project into clear, tracked phases of work.'],
    [/Client has funded escrow; work in progress/gi, 'Client has activated the phase; work in progress'],
    [/Client approved; payment triggered/gi, 'Client approved the deliverables'],
    [/auto-approved\*\* and payment released/gi, 'auto-approved**.'],
    [/Final payment is released from escrow to the professional/gi, 'The final deliverables are accepted and contract is complete'],
    [/Escrow is released according to the decision/gi, 'Contract is adjusted or terminated according to the decision'],
    [/through to delivery and payment/gi, 'through to delivery'],
  ],
  'public/docs/security.md': [
    [/payment release/gi, 'final project delivery'],
    [/\| Payment data \| Tokenized via PCI-DSS processor \|/g, '| Connections | End-to-end encrypted messaging |'],
    [/contract signing and payment withdrawals even if not enabled for login/gi, 'signing legally binding contracts'],
    [/Request payment outside the Platform/gi, 'Direct users outside the platform for file sharing'],
    [/Secure Payments/gi, 'Secure Milestone Tracking'],
    [/All project payments flow through an escrow system/gi, 'All project phases flow through a transparent tracking system'],
    [/Escrow System/gi, 'Project Traceability'],
    [/Client funds escrow before work begins/gi, 'Milestones and scope are securely logged'],
    [/Funds are held securely by our payment processor/gi, 'Deliverables are submitted through the platform'],
    [/Professionals never receive payment from clients directly — always via the platform/gi, 'Real-time updates restrict any unauthorized changes to agreed scope'],
    [/Never accept off-platform payments\.\*\* Doing so voids our protections and violates your agreement with LinkWrks/gi, 'Always use built-in milestones.** Going off-platform limits our ability to mediate disputes'],
    [/Payment velocity anomalies/gi, 'Unusual mass contract generation'],
  ],
  'public/docs/privacy-policy.md': [
    [/Payment preferences and billing information/gi, 'Project preferences and collaboration metadata'],
    [/, and payment processing/gi, '']
  ],
  'public/docs/introduction.md': [
    [/milestone-based payments/gi, 'traceable milestones'],
    [/Contracts, payments, and communications/gi, 'Contracts, deliverables, and communications'],
    [/no payment risk/gi, 'complete transparency on milestones']
  ],
  'public/docs/account-setup.md': [
    [/For tax and payment purposes/gi, 'For compliance and legal jurisdictions'],
    [/Payment method \| Yes \(before posting\) \| Credit\/debit card or bank transfer/g, 'Company Name | Yes (for clients) | For verified contract creation'],
    [/financial actions \(contract signing, payment withdrawal\)/gi, 'contract signings'],
    [/Payment events/gi, 'Milestone approvals']
  ]
};

for (const [f, rules] of Object.entries(files)) {
  const p = path.resolve(__dirname, f);
  if (!fs.existsSync(p)) continue;
  let content = fs.readFileSync(p, 'utf8');
  rules.forEach(([regex, repl]) => {
    content = content.replace(regex, repl);
  });
  fs.writeFileSync(p, content, 'utf8');
}
console.log('Docs updated properly.');
