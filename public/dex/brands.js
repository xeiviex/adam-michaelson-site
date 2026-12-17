/* Brand configuration for the two prototypes. The flow, copy structure, layout and components are identical;
   only the color pair, logo, phone numbers and brand-specific legal text differ.
   LEGAL: the Freedom Debt Relief text is transcribed from the current flow's screenshots (Dec 2026). The Achieve text is the
   same substance with the brand name swapped and the FDR-only registration number removed. It is placeholder copy for the
   prototype and must be replaced by Achieve's own approved language before anything real is built. */

const legalFor = (n, reg) => ({
  footer: [
    `${n} enrolls only unsecured debts, such as unsecured loans and credit cards. Any claims including “debt-free” statements are only referring to enrolled debt. ${n} is not a loan and does not provide relief for federally backed student loans or secured debt, such as auto loans or mortgages. All estimates for ${n}’s services are based on prior results, which will vary depending on your specific enrolled creditors and your individual program terms, including your ability to maintain your program deposits. ${n}’s services are estimated to resolve your debt faster and for a lower amount than your current monthly minimum payments. Not all ${n} clients are able to complete their program for various reasons, including their ability to save sufficient funds. ${n} does not guarantee that your debts will be resolved for a specific amount or percentage or within a specific period of time. ${n} is not a lender, creditor, or debt collector and is not a credit repair organization and does not provide or offer services or advice to repair, modify, or improve your credit. ${n} does not assume your debts, make monthly payments to creditors or provide tax, bankruptcy, accounting or legal advice. ${n}’s services are not available in all states and some programs may be offered through a law firm for legal services. ${n}’s fees may vary from state to state. Please contact a tax professional to discuss potential tax consequences of less than full balance debt resolution. The use of ${n} services will likely adversely affect your creditworthiness, may result in you being subject to collections or being sued by creditors or collectors and may increase the outstanding balances of your enrolled accounts due to the accrual of fees and interest. However, negotiated settlements ${n} obtains on your behalf resolve the entire account, including all accrued fees and interest. It is expected that you read and understand all program materials prior to enrollment.${reg ? ' ' + reg : ''}`,
    `Savings claims are an average, inclusive of ${n}’s fees, for all clients who either completed or terminated a debt resolution program in the year 2023. Individual results will vary based on your circumstances. If debt resolution ends up being a suitable option for you, we’ll provide you a tailored estimate of your program.`,
  ],
  estimate: [
    `Our estimates are based on prior results, which will vary depending on your specific enrolled creditors and your individual program terms. Not all clients are able to complete their program for various reasons, including their ability to save sufficient funds. We do not guarantee that your debts will be resolved for a specific amount or percentage or within a specific period of time. We do not assume your debts, make monthly payments to creditors or provide tax, bankruptcy, accounting or legal advice or credit repair services. Our service is not available in all states, including New Jersey, and our fees may vary from state to state. Please contact a tax professional to discuss potential tax consequences of less than full balance debt resolution. The use of debt settlement services will likely adversely affect your creditworthiness, may result in you being subject to collections or being sued by creditors or collectors and may increase the outstanding balances of your enrolled accounts due to the accrual of fees and interest. However, negotiated settlements we obtain on your behalf resolve the entire account, including all accrued fees and interest.${reg ? ' ' + reg : ''}`,
    `These estimates are not actual amounts or periods and are based on information you have provided, information from your credit report and/or information from third parties. Estimates are not for general use and are an approximation and not a guarantee. These estimates are based on assumptions derived from prior experience and publicly available information on interest rates, charges and minimum payment requirements for consumer debt, including the average APR on credit card accounts as reported in the Federal Reserve Board of Governor’s statistical release on Consumer Credit for the previous quarter and 29.99% for delinquent credit cards. These rates are blended with any other fixed term repayment and high interest loans you may have. Your actual rates, charges, fees and minimum payment requirements may be higher or lower. Actual estimates could also vary based on receipt of military benefits (SCRA and/or MLA).`,
  ],
  sms: `I consent to receive text messages, including marketing and account notifications, from ${n} at any mobile telephone number I provide. Message and data rates may apply. Consent is not a condition for purchase. Reply HELP for help. Reply STOP to cancel. If you choose not to consent, you may call us to continue your inquiry. Your SMS opt-in will not be shared with third parties for marketing purposes.`,
  calls: `I consent to receive calls, including marketing and promotional messages, from ${n}, including through the use of an automatic telephone dialing system or an artificial or prerecorded voice, at any telephone number I provide.`,
  creditAuth: `By clicking “Check my credit” I hereby confirm my written authorization for ${n} to verify my identity and obtain my credit report in order for ${n} to confirm my outstanding unsecured debts and evaluate potential debt solutions. This is a soft inquiry and does not affect my credit score.`,
  coappAuth: `By adding this person I confirm I have their permission, and that I am authorizing ${n} to verify their identity and obtain their credit report, as described above, to confirm outstanding unsecured debts and evaluate potential debt solutions.`,
});

export const BRANDS = {
  achieve1: {
    id: 'achieve1', name: 'Achieve', color: '#3300ff', accent: '#38aa3a',
    logo: '/achieve1/logo.png', mark: '/achieve1/mark.png', title: 'Achieve | Get out of debt',
    phone: '(833) 435-2021', phoneHref: '+18334352021',
    dc: { phone: '833-598-0058', href: '+18335980058', hours: null },
    assistant: 'Liv', minDebt: 7500,
    legal: legalFor('Achieve', ''),
  },
  fdr: {
    id: 'fdr', name: 'Freedom Debt Relief', short: 'Freedom', color: '#25408F', accent: '#D2242A',
    logo: '/fdr/logo.png', mark: '/fdr/logo.png', title: 'Freedom Debt Relief | Get out of debt',
    phone: '(888) 332-8180', phoneHref: '+18883328180',
    dc: { phone: '833-561-3143', href: '+18335613143', hours: [['Monday – Thursday', '7 AM – 9 PM CST'], ['Friday', '7 AM – 8 PM CST'], ['Saturday – Sunday', '7 AM – 8 PM CST']] },
    assistant: 'Liv', minDebt: 5000,
    legal: legalFor('Freedom Debt Relief (FDR)', 'C.P.D. Reg. No. T.S.12-03825.'),
  },
};
