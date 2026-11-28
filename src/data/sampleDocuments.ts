import type { SampleDocument } from '../types/safeclause.ts';

export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  {
    id: 'freelance-contract',
    label: 'Freelance Software Contract',
    subtitle: 'Net 90, IP pre-payment transfer, 24-mo non-compete, uncapped indemnity',
    content: `MASTER INDEPENDENT CONTRACTOR AGREEMENT

This Master Independent Contractor Agreement ("Agreement") is entered into as of October 15, 2026, by and between:

Client: Northstar Meridian Holdings LLC ("Client"), located at 440 Terry Ave N, Suite 900, Seattle, WA 98109, EIN: 84-2910442, represented by Marcus Vance (marcus.vance@northstarmeridian.com, +1 (206) 555-0194).

Contractor: Elena Rostova Consulting ("Contractor"), Tax ID / SSN: 555-82-9914, reachable at elena.rostova@rostovalabs.io and +1 (415) 555-0148.

1. SERVICES & DELIVERABLES
Contractor shall design and deliver the Core Analytics SDK and accompanying API integrations for Client's platform.

2. FEES, INVOICING & NET 90 WITHHOLDING
Client shall pay Contractor $18,500 USD upon final acceptance. All undisputed invoices are payable Net 90 days from Client's written acceptance. Client may withhold up to 100% of any milestone payment indefinitely if Client determines, in its sole discretion, that deliverables require further modification.
Remittance Account: IBAN DE89370400440532013000 | Routing: 121000358 | Account: 482910384712.

3. IMMEDIATE INTELLECTUAL PROPERTY TRANSFER
All work product, source code, inventions, and pre-existing utilities incorporated into deliverables shall vest exclusively in Northstar Meridian Holdings LLC immediately upon creation, regardless of whether Contractor has received payment for the applicable milestone.

4. WORLDWIDE NON-COMPETE (24 MONTHS)
During the term of this Agreement and for twenty-four (24) months thereafter, Elena Rostova Consulting shall not directly or indirectly provide software engineering, analytics, or consulting services to any enterprise software business worldwide.

5. UNCAPPED INDEMNIFICATION & LIABILITY
Contractor shall indemnify, defend, and hold harmless Client from any and all claims, consequential damages, lost profits, and legal fees without any monetary cap, whereas Client's maximum aggregate liability under this Agreement shall not exceed $500 USD.

6. TERMINATION FOR CONVENIENCE
Client may terminate this Agreement immediately upon 24 hours' written notice without payment for partially completed sprint milestones.`,
  },
  {
    id: 'startup-nda',
    label: 'One-Way Startup NDA',
    subtitle: 'Perpetual secrecy, broad residuals, one-sided injunctive relief',
    content: `CONFIDENTIALITY AND NON-DISCLOSURE AGREEMENT

This Agreement is made between Apex BioCompute Inc. ("Discloser"), Tax ID 91-4820119, contact: Priya Nair (priya@apexbiocompute.ai, +1 650-555-0182), and Julian Mercer ("Recipient"), National ID: 774-19-8832, email: j.mercer@merceradvisory.co, phone: (312) 555-0177.

1. DEFINITION OF CONFIDENTIAL INFORMATION
"Confidential Information" means any oral, visual, or written business, technical, or pricing information disclosed by Discloser, even if not marked confidential, and excludes no publicly available information unless proven by clear and convincing judicial record.

2. PERPETUAL OBLIGATION
Recipient's obligations of confidentiality and non-use shall survive termination in perpetuity for all disclosures, including general business concepts.

3. NO RESIDUALS & AUTOMATIC INJUNCTIVE RELIEF
Recipient waives any right to use unaided memory or general industry knowledge retained from evaluating Discloser's materials. Discloser shall be entitled to immediate ex parte injunctive relief without posting bond, and Recipient shall bear all legal fees regardless of outcome.

4. RETURN & CERTIFICATION
Within 48 hours of request, Recipient must purge all local backups and deliver a notarized affidavit signed by Julian Mercer.`,
  },
  {
    id: 'vendor-invoice',
    label: 'Vendor SaaS Order & Invoice',
    subtitle: 'Auto-renewal lock-in, unilateral fee hike, non-refundable prepay',
    content: `ENTERPRISE ORDER FORM & INVOICE #INV-2026-8841

Vendor: CloudPulse Telemetry Corp., VAT ID: GB984221034, Billing Contact: Hannah Lindqvist (billing@cloudpulsetelemetry.com, +44 20 7946 0821).
Wire Instructions: IBAN GB29NWBK60161331926819 | SWIFT: NWBKGB2L.

Customer: Harborlight Freight Ltd., Tax ID: 47-9031824, Authorized Signer: David Okafor (david.okafor@harborlightfreight.com, +1 646-555-0129).

1. SUBSCRIPTION & PREPAYMENT
Annual Enterprise Plan: $24,000 USD payable upfront within 10 days. All fees are strictly non-refundable under all circumstances, including vendor service suspension or termination for convenience by Vendor.

2. AUTOMATIC RENEWAL & CANCELLATION TRAP
This Order Form automatically renews for successive 24-month periods at Vendor's then-current list price (which Vendor may increase up to 35% annually without cap) unless Customer delivers written cancellation notice by certified mail at least 120 days prior to the renewal date.

3. DATA RETENTION & AUDIT PENALTY
Upon expiration, Vendor may retain Customer telemetry logs indefinitely and charge a $5,000 data export fee.`,
  },
];
