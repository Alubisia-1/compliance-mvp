export function generateDPIATemplate(): string {
  return `# Data Protection Impact Assessment (DPIA)

**Project/Processing Activity:** [PROJECT NAME]
**Assessment Date:** [DATE]
**Assessor:** [NAME AND ROLE]
**Version:** 1.0

---

## 1. Need for a DPIA

### 1.1 Describe the Processing

**What is the nature of the processing?**
[Describe what you plan to do with the personal data]

**What is the scope of the processing?**
- Categories of data subjects: [e.g., customers, employees, members of the public]
- Categories of personal data: [e.g., names, contact details, financial data]
- Volume of data: [estimated number of records/individuals]
- Geographical scope: [e.g., UK only, UK and EU, worldwide]

**What is the context of the processing?**
[Describe the relationship with data subjects, how the data is collected, any relevant previous experiences]

**What are the purposes of the processing?**
[List the specific purposes for processing]

### 1.2 Why is a DPIA Required?

- [ ] Systematic and extensive evaluation of personal aspects (profiling)
- [ ] Large-scale processing of special category data
- [ ] Systematic monitoring of public areas
- [ ] Use of new technologies
- [ ] Processing prevents data subjects exercising rights
- [ ] Large-scale automated decision-making with legal effects
- [ ] Matching or combining datasets
- [ ] Processing data concerning vulnerable individuals
- [ ] Innovative use of personal data
- [ ] Processing that may prevent data subjects exercising control

---

## 2. Describe the Processing

### 2.1 Data Flow

**Collection:**
- How is data collected? [e.g., online forms, phone, in person]
- What information is provided to data subjects at collection?

**Storage:**
- Where is data stored? [e.g., cloud service, on-premises servers]
- What security measures protect stored data?

**Use:**
- Who has access to the data?
- How is data used in practice?

**Sharing:**
- Is data shared with third parties? If so, who?
- What safeguards are in place for sharing?

**Retention:**
- How long is data kept?
- How is data securely deleted?

### 2.2 Data Flow Diagram

[Insert or describe a diagram showing how data flows through your systems]

---

## 3. Consultation

### 3.1 Stakeholder Consultation

| Stakeholder | Date | Summary of Input |
|-------------|------|------------------|
| Data Protection Officer | | |
| IT/Security Team | | |
| Legal/Compliance | | |
| Business Owner | | |

### 3.2 Data Subject Consultation

**Have data subjects been consulted?**
- [ ] Yes - [Describe method and findings]
- [ ] No - [Explain why not]

---

## 4. Assess Necessity and Proportionality

### 4.1 Lawful Basis

**What is the lawful basis for processing?**
- [ ] Consent
- [ ] Contract
- [ ] Legal obligation
- [ ] Vital interests
- [ ] Public task
- [ ] Legitimate interests

**If legitimate interests, document the assessment:**
- Purpose: [What is the legitimate interest?]
- Necessity: [Is processing necessary for that purpose?]
- Balancing: [Do the individual's interests override?]

### 4.2 Data Minimisation

**Is the data collected limited to what is necessary?**
[Explain how you have minimised data collection]

### 4.3 Purpose Limitation

**Is processing limited to the stated purposes?**
[Confirm data will only be used for specified purposes]

### 4.4 Data Quality

**How do you ensure data is accurate and up to date?**
[Describe verification and update processes]

---

## 5. Identify and Assess Risks

### 5.1 Risks to Individuals

| Risk | Likelihood | Severity | Overall Risk |
|------|------------|----------|--------------|
| Unauthorised access to data | Low/Medium/High | Low/Medium/High | |
| Data breach/loss | | | |
| Inaccurate data | | | |
| Excessive data collection | | | |
| Inability to exercise rights | | | |
| Re-identification from anonymised data | | | |
| Discrimination | | | |
| Financial loss | | | |
| Reputational damage | | | |
| Physical harm | | | |
| [Add other relevant risks] | | | |

### 5.2 Risk Assessment Matrix

**Likelihood Scale:**
- Low: Unlikely to occur
- Medium: May occur occasionally
- High: Likely to occur frequently

**Severity Scale:**
- Low: Minor inconvenience
- Medium: Significant impact
- High: Serious harm

---

## 6. Identify Measures to Mitigate Risks

| Risk | Mitigation Measure | Effect on Risk | Residual Risk | Approved |
|------|-------------------|----------------|---------------|----------|
| Unauthorised access | Access controls, encryption | Reduces likelihood | Low | Yes/No |
| Data breach | Security measures, breach response plan | Reduces severity | Low | |
| [Continue for each risk] | | | | |

### 6.1 Security Measures

- [ ] Encryption at rest
- [ ] Encryption in transit
- [ ] Access controls (role-based)
- [ ] Multi-factor authentication
- [ ] Regular security testing
- [ ] Security training for staff
- [ ] Incident response plan
- [ ] [Other measures]

### 6.2 Organisational Measures

- [ ] Data protection training
- [ ] Clear policies and procedures
- [ ] Regular audits
- [ ] Third-party due diligence
- [ ] Data processing agreements
- [ ] [Other measures]

---

## 7. Sign Off and Record Outcomes

### 7.1 Measures Approved

[List the measures that will be implemented]

### 7.2 Residual Risks Accepted

[Document any residual risks that are accepted and why]

### 7.3 ICO Consultation Required?

- [ ] No - Residual risks are acceptable after mitigation
- [ ] Yes - High residual risks that cannot be mitigated

**If yes, complete ICO prior consultation before processing begins.**

### 7.4 Approval

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Project Owner | | | |
| Data Protection Officer | | | |
| Senior Management | | | |

---

## 8. Integration and Review

### 8.1 Integration

- [ ] Measures integrated into project plan
- [ ] Privacy by design principles applied
- [ ] Staff trained on new procedures

### 8.2 Review Schedule

**Review Date:** [DATE - recommend within 12 months or sooner if changes occur]

**Triggers for Review:**
- Changes to processing activities
- Security incidents
- New risks identified
- Regulatory changes
- Complaints from data subjects

---

## Appendices

### Appendix A: Data Processing Record
[Include relevant ROPA entries]

### Appendix B: Supporting Documentation
[List and attach relevant documents]

### Appendix C: Consultation Records
[Include meeting notes, survey results, etc.]
`;
}
