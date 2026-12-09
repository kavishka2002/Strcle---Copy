import type { DocumentField, DocumentTemplate } from "./document-library";

const fields: Record<string, [label: string, placeholder: string]> = {
  date: ["Date", "Date"],
  sender: ["Your full name", "e.g. Kamal Perera"],
  address: ["Your address", "House number, street and town"],
  recipient: ["Recipient's title or organisation", "e.g. The Divisional Secretary"],
  subject: ["Subject of the letter", "Enter the subject"],
  reason: ["Request or reason", "Explain your request or reason"],
  details: ["Additional details", "Relevant dates, numbers or supporting information"],
  phone: ["Phone number", "07X XXX XXXX"],
  reference: ["Reference number or details", "Application, certificate or reference number"],
  authorizedPerson: ["Name of the authorised person", "Full name"],
  identity: ["National Identity Card number", "NIC number"],
  declaration: ["Declaration", "Set out the facts you wish to declare"],
  studentName: ["Student's full name", "Full name"],
  grade: ["Grade or class", "e.g. Grade 7, Class A"],
  period: ["Period", "Start and end dates"],
  birthDate: ["Date of birth", "Date of birth"],
  candidateName: ["Candidate's name", "Name used for the examination"],
  examDetails: ["Examination, year and index number", "Enter the examination details"],
  position: ["Position", "Job title or department"],
  qualifications: ["Qualifications and experience", "Relevant qualifications or experience"],
  email: ["Email address", "name@example.com"],
  lastDay: ["Last working day", "Enter the date"],
  profile: ["Professional profile", "A brief introduction"],
  education: ["Education", "Institution, qualification and year"],
  experience: ["Work experience", "Position, employer and responsibilities"],
  skills: ["Skills", "Relevant skills"],
  references: ["Referees", "Names and contact details"],
  business: ["Business name and address", "Business details"],
  invoiceNo: ["Invoice number", "INV-001"],
  customer: ["Customer", "Name and address"],
  items: ["Items, quantities and unit prices", "Enter one item per line"],
  total: ["Total amount (LKR)", "0.00"],
  quoteNo: ["Quotation reference", "QT-001"],
  validity: ["Validity period", "e.g. 14 days"],
  receiptNo: ["Receipt number", "RC-001"],
  payer: ["Payer", "Full name"],
  amount: ["Amount (LKR)", "0.00"],
  purpose: ["Purpose of payment", "Relevant payment details"],
  paymentMethod: ["Payment method", "Cash, bank transfer or other method"],
  voucherNo: ["Voucher number", "PV-001"],
  payee: ["Payee", "Full name"],
  seller: ["Seller's name and address", "Enter the seller's details"],
  buyer: ["Buyer's name and address", "Enter the buyer's details"],
  vehicle: ["Vehicle details and registration number", "Make, model and registration number"],
  price: ["Agreed price (LKR)", "0.00"],
  terms: ["Agreed terms", "Enter the terms agreed by the parties"],
  landlord: ["Landlord's name and address", "Enter the landlord's details"],
  tenant: ["Tenant's name and address", "Enter the tenant's details"],
  property: ["Property details and address", "Full address"],
  rent: ["Monthly rent and deposit (LKR)", "Enter the rent and deposit separately"],
  patient: ["Patient's full name", "Full name"],
  recordDetails: ["Hospital number or treatment date", "Relevant record details"],
  relationship: ["Relationship to the patient", "Patient, guardian or authorised representative"],
  policyNo: ["Insurance policy number", "Policy number"],
  incident: ["Incident date and details", "Describe the incident and give the date"],
  claimAmount: ["Claim amount, if applicable (LKR)", "0.00"]
};

const letters: Record<string, [description: string, request: string]> = {
  "general-request": ["Submit a request to a public office or another organisation.", "I would appreciate your assistance with this matter."],
  "grama-niladhari": ["Make a formal request to your Grama Niladhari.", "Please review the matter and provide the relevant recommendation or guidance."],
  "divisional-secretariat": ["Address a formal request to a Divisional Secretariat.", "I would be grateful if your office could consider this matter and take the appropriate action."],
  "residence-confirmation": ["Request written confirmation of your address.", "Please provide written confirmation that I reside at the address given above."],
  "income-certificate": ["Ask for confirmation of household income.", "Please let me know how I can obtain confirmation of my household income for the purpose described above."],
  "certificate-copy": ["Request a copy of an existing certificate.", "Please advise how I can obtain a certified copy of the certificate referenced above."],
  complaint: ["Bring an incident or service issue to an organisation's attention.", "Please investigate this complaint and let me know what steps can be taken to resolve it."],
  "permission-request": ["Request permission for an activity or event.", "I would be grateful for permission to carry out the activity described above."],
  "authorization-letter": ["Authorise someone to carry out a specified task on your behalf.", "I authorise {{authorizedPerson}} to carry out the task described above on my behalf."],
  "school-leave": ["Request a period of leave for a student.", "I request leave for my child, {{studentName}}, of {{grade}}, for the following period: {{period}}."],
  "principal-letter": ["Write to the principal about a school matter.", "I would appreciate your guidance or approval concerning the matter described above."],
  "school-admission": ["Ask a school to consider a child for admission.", "Please consider {{studentName}} for admission to {{grade}}. I can provide any supporting documents you require."],
  "scholarship-request": ["Request a scholarship or educational support.", "Please consider {{studentName}} for scholarship or financial support to continue their studies."],
  "exam-certificate-copy": ["Request a copy of an examination certificate.", "Please advise how {{candidateName}} can obtain a certified copy of the certificate for the examination noted above."],
  "job-application": ["Apply for an advertised position.", "Please consider my application for the position of {{position}}. I have included my relevant qualifications and experience."],
  "cover-letter": ["Introduce yourself when submitting a CV.", "I would welcome the opportunity to discuss how my skills and experience could contribute to the role of {{position}}."],
  resignation: ["Give written notice of resignation.", "I am resigning from my position as {{position}}. My proposed last working day is {{lastDay}}. I will assist with the handover."],
  "service-certificate": ["Ask for a certificate confirming your employment.", "Please let me know how I can obtain a service certificate confirming my role and period of employment."],
  "leave-request": ["Request leave from work.", "I request leave for the following period: {{period}}."],
  "medical-record-copy": ["Ask a healthcare provider for a copy of a medical record.", "Please advise how to obtain a copy of the records described above, including any identification you require."],
  "insurance-claim": ["Notify an insurer of an incident and request claim instructions.", "Please review this incident under the policy noted above and advise me on the claim process and supporting documents."]
};

const signature = "........................................";
const forms: Record<string, { description: string; content?: string; legalNotice?: string }> = {
  "affidavit-draft": {
    description: "Prepare a declaration for review by a lawyer or authorised officer.",
    content: `AFFIDAVIT — DRAFT\n\nDate: {{date}}\n\nI, {{sender}}, holder of National Identity Card number {{identity}}, of {{address}}, declare that the following facts are true and correct:\n\n{{declaration}}\n\nI make this declaration to the best of my knowledge and belief.\n\n${signature}\nDeclarant's signature\n\nWitness, Commissioner for Oaths or notary: ${signature}`,
    legalNotice: "This is a draft for review. Consult a lawyer or authorised Commissioner for Oaths before signing. Witnessing, notarisation or other formal requirements may apply."
  },
  "cv-resume": {
    description: "Prepare a basic CV with your education, experience and skills.",
    content: "CURRICULUM VITAE\n\n{{sender}}\n{{address}}\nPhone: {{phone}}    Email: {{email}}\n\nPROFESSIONAL PROFILE\n{{profile}}\n\nEDUCATION\n{{education}}\n\nWORK EXPERIENCE\n{{experience}}\n\nSKILLS\n{{skills}}\n\nREFEREES\n{{references}}"
  },
  invoice: {
    description: "Record items, quantities and charges for a transaction.",
    content: `INVOICE\n\n{{business}}\n\nInvoice No.: {{invoiceNo}}\nDate: {{date}}\n\nBill to:\n{{customer}}\n\nItem / Quantity / Unit price\n{{items}}\n\nTotal: LKR {{total}}\n\nNotes: {{details}}\n\n${signature}\nSignature`
  },
  quotation: {
    description: "Quote prices for goods or services.",
    content: `QUOTATION\n\n{{business}}\n\nReference: {{quoteNo}}\nDate: {{date}}\n\nTo: {{customer}}\n\nItem / Description / Price\n{{items}}\n\nEstimated total: LKR {{total}}\nValid for: {{validity}}\n\nNotes: {{details}}\n\n${signature}\nSignature or stamp`
  },
  receipt: {
    description: "Record a payment you received.",
    content: `RECEIPT\n\nReceipt No.: {{receiptNo}}\nDate: {{date}}\n\n{{business}}\n\nReceived LKR {{amount}} from {{payer}} for {{purpose}}.\n\nPayment method: {{paymentMethod}}\n\n${signature}\nRecipient's signature`
  },
  "payment-voucher": {
    description: "Keep an internal record of a payment.",
    content: `PAYMENT VOUCHER\n\nBusiness: {{business}}\nVoucher No.: {{voucherNo}}\nDate: {{date}}\n\nPayee: {{payee}}\nAmount paid: LKR {{amount}}\nPurpose: {{purpose}}\nPayment method or reference: {{paymentMethod}}\n\nPrepared by: ${signature}\nApproved by: ${signature}\nAcknowledged by: ${signature}`
  },
  "vehicle-sale-draft": {
    description: "Record the proposed terms of a vehicle sale for review.",
    content: "VEHICLE SALE AGREEMENT — DRAFT\n\nDate: {{date}}\n\nSeller:\n{{seller}}\n\nBuyer:\n{{buyer}}\n\nVehicle details:\n{{vehicle}}\n\nAgreed price: LKR {{price}}\n\nAgreed terms and payment details:\n{{terms}}\n\nSeller's signature: ............................    Date: ................\n\nBuyer's signature: ............................    Date: ................\n\nWitness 1: ........................................    Witness 2: ........................................",
    legalNotice: "This is a preliminary draft for review. Seek legal advice and check the applicable vehicle transfer procedures before signing. Witnesses, supporting documents or certification may be required."
  },
  "house-rental-draft": {
    description: "Record proposed terms for renting a house for review.",
    content: "HOUSE RENTAL AGREEMENT — DRAFT\n\nDate: {{date}}\n\nLandlord:\n{{landlord}}\n\nTenant:\n{{tenant}}\n\nProperty:\n{{property}}\n\nMonthly rent and deposit (LKR): {{rent}}\nRental period: {{period}}\n\nOther agreed terms:\n{{terms}}\n\nLandlord's signature: ............................    Date: ................\n\nTenant's signature: ...............................    Date: ................\n\nWitness 1: ........................................    Witness 2: ........................................",
    legalNotice: "This is a preliminary draft for review. Seek legal advice and check the applicable rental or property requirements before use. Witnessing, stamp duties, notarisation or other formalities may apply."
  },
  "official-forms-directory": {
    description: "Find links to government agencies and their official forms."
  }
};

export function englishDocumentTemplate(template: DocumentTemplate): DocumentTemplate {
  const englishFields = template.fields?.map((field): DocumentField => {
    const [label, placeholder] = fields[field.id];
    return { ...field, label, placeholder };
  });
  const entry = letters[template.id];
  if (entry) {
    const [description, request] = entry;
    const commonFields = new Set(["date", "sender", "address", "recipient", "subject", "reason", "details", "phone"]);
    const extraLines = englishFields?.filter(field => !commonFields.has(field.id) && !request.includes(`{{${field.id}}}`))
      .map(field => `${field.label}: {{${field.id}}}`).join("\n") ?? "";
    return {
      ...template, language: "en", fields: englishFields, description,
      content: ["{{sender}}\n{{address}}\n{{phone}}", "{{date}}", "{{recipient}}", "Dear Sir or Madam,", "Re: {{subject}}",
        "{{reason}}", extraLines, "{{details}}", request, `Yours faithfully,\n\n${signature}\n{{sender}}`].filter(Boolean).join("\n\n")
    };
  }
  return { ...template, ...forms[template.id], language: "en", fields: englishFields };
}
