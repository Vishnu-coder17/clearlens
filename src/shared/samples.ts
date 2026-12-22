import type { SampleDocument } from './types.ts';

export const SAMPLE_DOCUMENTS: readonly SampleDocument[] = [
  {
    id: 'medical-sample',
    domain: 'MEDICAL',
    title: 'Prescription & Lab Report',
    subtitle: 'Outpatient metabolic panel + Rx note',
    badgeText: 'Medical Sample',
    description: 'Includes elevated HbA1c & LDL markers, four prescribed medicines with abbreviated latin dosing, and a caution note.',
    content: `CITYVIEW OUTPATIENT CLINIC — DISCHARGE & LAB SUMMARY
Date: 14 Oct 2026 | Dept: Internal Medicine
Patient Note: T2DM follow-up w/ mild URI symptoms (cough x 4 days, low-grade fever).
Known Allergies: NKDA (verify penicillin tolerance prior to first dose).

DIAGNOSTIC LAB PANEL (FASTING):
- Hemoglobin (Hb): 13.8 g/dL (Ref: 13.0–17.0 g/dL) — Normal
- WBC Count: 8.2 x10^3/uL (Ref: 4.0–11.0 x10^3/uL) — Normal
- Fasting Plasma Glucose: 158 mg/dL (Ref: 70–99 mg/dL) — HIGH
- HbA1c: 7.4% (Ref: <5.7% normal; 5.7–6.4% prediabetes) — HIGH
- Total Cholesterol: 238 mg/dL (Ref: <200 mg/dL) — HIGH
- LDL Cholesterol: 162 mg/dL (Ref: <100 mg/dL optimal) — HIGH
- HDL Cholesterol: 44 mg/dL (Ref: >40 mg/dL) — Normal
- Serum Creatinine: 0.9 mg/dL (Ref: 0.7–1.3 mg/dL) — Normal
- Serum Potassium (K+): 5.0 mmol/L (Ref: 3.5–5.1 mmol/L) — High-Normal (monitor)
- TSH: 2.3 mIU/L (Ref: 0.4–4.0 mIU/L) — Normal

Rx (MEDICATIONS):
1. Tab. Metformin 500 mg — 1-0-1 PO pc (BD after meals). Continue long-term.
2. Tab. Atorvastatin 20 mg — 0-0-1 PO HS (bedtime). Ongoing. Avoid excessive grapefruit juice.
3. Tab. Amoxicillin-Clavulanate 625 mg — 1-1-1 PO pc (TDS) x 5 days. Complete full course.
4. Cap. Pantoprazole 40 mg — 1-0-0 PO ac (30 mins before breakfast) x 5 days.

NOTES & SAFETY:
- Hold Metformin if severe vomiting, diarrhea, dehydration, or scheduled for IV contrast CT scan (risk of lactic acidosis).
- Discontinue Amoxicillin-Clavulanate and seek urgent care if rash, hives, or facial swelling develops.
- Mild GI upset/loose stools possible with antibiotic and Metformin; maintain oral hydration.
- Reduce refined carbohydrates, brisk walk 30 mins daily.
- Review w/ physician in 2 weeks (sooner if fever > 101.5°F persists > 48 hrs). Repeat lipid panel & HbA1c in 12 weeks.`,
  },
  {
    id: 'legal-sample',
    domain: 'LEGAL',
    title: 'Lease Renewal Addendum',
    subtitle: 'Residential rental agreement clauses',
    badgeText: 'Legal Sample',
    description: 'Contains an automatic 12-month renewal lock-in, deposit deductions for normal wear, and mandatory arbitration wording.',
    content: `HARBORVIEW RESIDENTIAL PROPERTIES LLC
LEASE RENEWAL ADDENDUM & STANDARD TERMS

1. Term & Automatic Renewal (Evergreen Clause):
Unless Lessee delivers written notice of non-renewal via certified mail no fewer than sixty (60) calendar days prior to the expiration date of the Initial Term, this Agreement shall automatically renew for an additional twelve (12) month period ("Renewal Term") at a base monthly rent adjusted upward by twelve percent (12%) above the expiring Base Rent, or prevailing market rate as unilaterally determined by Lessor, whichever is greater.

2. Early Termination Fee:
In the event Lessee vacates prior to expiration of the Initial Term or any Renewal Term, Lessee shall remain liable for the balance of unpaid rent OR, at Lessor's sole election, a liquidated early termination fee equal to three (3) months' Base Rent, in addition to forfeiture of the Security Deposit.

3. Security Deposit Deductions:
Security Deposit ($2,400) shall be returned within forty-five (45) days post-surrender, less deductions deemed necessary by Lessor in its reasonable discretion, including but not limited to full interior repainting, carpet replacement regardless of age, and routine cosmetic restoration, notwithstanding ordinary wear and tear.

4. Right of Entry:
Lessor and its agents may enter the Premises at reasonable hours upon twelve (12) hours' electronic notice for inspection, repairs, or showing to prospective tenants/purchasers. Emergency entry requires no notice.

5. Maintenance & Utilities:
Lessee shall maintain electricity, gas, and internet services in Lessee's name. Lessor shall remain responsible for structural repairs, plumbing risers, heating systems, and maintaining the Premises in habitable condition pursuant to applicable housing code. Lessee shall promptly notify Lessor of defects.

6. Quiet Enjoyment:
So long as Lessee timely performs all obligations herein, Lessee shall peacefully and quietly hold and enjoy the Premises without unlawful disturbance by Lessor.

7. Dispute Resolution & Waiver of Rights:
All disputes arising out of or relating to this Lease shall be resolved exclusively by binding private arbitration administered in Lessor's chosen venue. Lessee hereby irrevocably waives any right to trial by jury and any right to initiate or participate in any class, collective, or representative action against Lessor.`,
  },
] as const;
