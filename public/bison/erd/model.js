/* Bison data model, draft 3. This file is the single source for the /bison/erd/ page: edit here, the page redraws.
   Field: [name, type, target?]
     type 'pk'       primary key
     type 'fk'       belongs to one <target> (many rows here to one row there)
     type 'fk?'      same, optional
     type 'poly'     points at one of several tables; target lists the usual ones
     type 'operand'  a constant, a business attribute, a calculation or an application field
     type 'value'    a constant or a calculation
     anything else   plain column type, shown as written */

export const DOMAINS = [
  { id: 'core', name: 'Business and data', note: 'Who the business is and everything we know about it, each fact with a time and a source.' },
  { id: 'catalog', name: 'Partners and products', note: 'Who we work with, what they offer, who qualifies and what it costs.' },
  { id: 'pipeline', name: 'Pipeline', note: 'One business moving from lead to a live product.' },
  { id: 'records', name: 'Activity and records', note: 'The timeline of everything that happens to a business, plus the records that carry real content.' },
  { id: 'access', name: 'Users and access', note: 'Who can log in or call the API, and what they did.' }
];

const OPERAND = ['business_attribute', 'calculation'];

export const ENTITIES = [
  /* ---------- Business and data ---------- */
  { id: 'business', name: 'Business', domain: 'core',
    note: 'Deliberately thin. Almost everything about a business lives in business values.',
    fields: [
      ['id', 'pk'], ['legal_name', 'text'], ['dba', 'text'],
      ['status', 'lead | active | inactive'], ['can_contact', 'yes/no'], ['created_at', 'time']
    ] },
  { id: 'contact', name: 'Contact', domain: 'core',
    note: 'A person. May never log in.',
    fields: [['id', 'pk'], ['first_name', 'text'], ['last_name', 'text'], ['email', 'text'], ['phone', 'text'], ['created_at', 'time']] },
  { id: 'business_contact', name: 'Business contact', domain: 'core',
    note: 'Many to many between business and contact. Type and title belong to the pairing, not the person.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['contact_id', 'fk', 'contact'],
      ['contact_type', 'primary | secondary | do not contact'], ['title', 'text'],
      ['is_owner', 'yes/no'], ['ownership_pct', 'number']
    ] },
  { id: 'consent', name: 'Consent', domain: 'core',
    note: 'Permission to contact, pull credit, sign electronically or share data. Kept with the exact wording shown.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['contact_id', 'fk', 'contact'],
      ['consent_type', 'contact | credit pull | e-sign | data sharing'], ['wording_version', 'text'],
      ['granted_at', 'time'], ['revoked_at', 'time'], ['captured_in', 'poly', ['lead', 'application']]
    ] },
  { id: 'business_attribute', name: 'Business attribute', domain: 'core',
    note: 'The standard list of things a business can have a value for. Derived and aggregate attributes point at their definition.',
    fields: [
      ['id', 'pk'], ['key', 'text'], ['name', 'text'], ['data_type', 'number | text | yes/no | date'],
      ['unit', 'text'], ['category', 'text'], ['kind', 'raw | derived | aggregate'],
      ['calculation_id', 'fk?', 'calculation'], ['aggregation_id', 'fk?', 'aggregation'], ['status', 'active | inactive']
    ] },
  { id: 'business_value', name: 'Business value', domain: 'core',
    note: 'One recorded fact. Rows are only ever added, so history is kept and the latest row from the most trusted source is the current value.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['attribute_id', 'fk', 'business_attribute'],
      ['value', 'typed by attribute'], ['period_start', 'date'], ['period_end', 'date'], ['recorded_at', 'time'],
      ['source_id', 'fk', 'source'], ['source_record_id', 'poly', ['source_pull', 'application', 'lead', 'calculation', 'aggregation']]
    ] },
  { id: 'source', name: 'Source', domain: 'core',
    note: 'Every place a value can come from. Precedence decides which source wins when two disagree.',
    fields: [
      ['id', 'pk'], ['name', 'text'],
      ['source_type', 'self-attested | bureau | bank data | public record | partner | Bison calculation'],
      ['partner_id', 'fk?', 'partner'], ['precedence', 'number'], ['status', 'active | inactive']
    ] },
  { id: 'source_pull', name: 'Source pull', domain: 'core',
    note: 'The log of one request to an outside source, such as a credit check. Values it produced point back here.',
    fields: [
      ['id', 'pk'], ['source_id', 'fk', 'source'], ['business_id', 'fk', 'business'], ['requested_by', 'fk?', 'user'],
      ['requested_at', 'time'], ['status', 'pending | complete | failed'], ['vendor_reference', 'text'],
      ['payload_ref', 'file'], ['cost', 'money']
    ] },
  { id: 'calculation', name: 'Calculation', domain: 'core',
    note: 'Value, operator, value. Either side can be another calculation, so they nest. Arithmetic only.',
    fields: [
      ['id', 'pk'], ['name', 'text'], ['version', 'number'], ['left', 'operand', OPERAND],
      ['operator', '+ | − | × | ÷ | min | max'], ['right', 'operand', OPERAND], ['unit', 'text'], ['status', 'draft | active | retired']
    ] },
  { id: 'aggregation', name: 'Aggregation', domain: 'core',
    note: 'A function over raw records in a time window, such as returned payments in the past 30 days.',
    fields: [
      ['id', 'pk'], ['name', 'text'], ['version', 'number'], ['function', 'sum | count | average | min | max'],
      ['dataset', 'bank transactions | invoices | payments'], ['filter', 'text'], ['window_days', 'number'],
      ['status', 'draft | active | retired']
    ] },

  { id: 'asset', name: 'Asset', domain: 'core',
    note: 'A physical or financial thing the business owns or wants to buy. Equipment first; the type leaves room for vehicles, receivables and others.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'],
      ['asset_type', 'equipment | vehicle | receivables | real estate | reserves'], ['description', 'text'],
      ['make', 'text'], ['model', 'text'], ['year', 'number'], ['serial_number', 'text'], ['condition', 'new | used'],
      ['purchase_price', 'money'], ['appraised_value', 'money'], ['valued_at', 'date'],
      ['vendor_partner_id', 'fk?', 'partner'], ['status', 'to be purchased | owned | sold']
    ] },

  /* ---------- Partners and products ---------- */
  { id: 'partner', name: 'Partner', domain: 'catalog',
    note: 'A lender, a lead source, an embed partner, an equipment vendor or a data vendor. Bison\u2019s own lending entity, if it has one, is a partner too, so its products sit in the same catalog.',
    fields: [
      ['id', 'pk'], ['name', 'text'], ['partner_type', 'lender | lead source | embed partner | equipment vendor | data vendor'],
      ['ownership', 'third party | Bison entity'],
      ['status', 'prospect | onboarding | active | paused | ended'], ['created_at', 'time']
    ] },
  { id: 'partner_agreement', name: 'Partner agreement', domain: 'catalog',
    note: 'How money moves between Bison and the partner. Bison’s commission lives here, not in fees.',
    fields: [
      ['id', 'pk'], ['partner_id', 'fk', 'partner'],
      ['comp_model', '% of funded amount | flat per funded deal | per lead'], ['rate', 'value', ['calculation']],
      ['clawback_days', 'number'], ['effective_from', 'date'], ['effective_to', 'date']
    ] },
  { id: 'product_category', name: 'Product category', domain: 'catalog',
    note: 'Loan, deposit, credit monitoring and others.',
    fields: [['id', 'pk'], ['name', 'text']] },
  { id: 'product_type', name: 'Product type', domain: 'catalog',
    note: 'For example term loan, line of credit, invoice factoring, equipment finance.',
    fields: [['id', 'pk'], ['category_id', 'fk', 'product_category'], ['name', 'text']] },
  { id: 'product', name: 'Product', domain: 'catalog',
    note: 'One partner’s offering. The last seven columns describe how it charges and repays, in the product’s own terms.',
    fields: [
      ['id', 'pk'], ['partner_id', 'fk', 'partner'], ['product_type_id', 'fk', 'product_type'], ['name', 'text'],
      ['status', 'active | inactive'],
      ['price_type', 'interest rate | factor rate | discount + advance rate | lease rate | flat fee'],
      ['rate_basis', 'fixed | index + spread'],
      ['repayment_type', 'amortizing | interest-only | balloon | revolving | % of receipts | per invoice'],
      ['payment_frequency', 'daily | weekly | monthly'],
      ['security_type', 'unsecured | blanket lien | equipment | receivables | reserves | real estate'],
      ['guarantee_required', 'yes/no'], ['recourse', 'yes/no']
    ] },
  { id: 'policy', name: 'Policy', domain: 'catalog',
    note: 'The lender’s credit box for one product. Versioned: one active at a time, old versions kept.',
    fields: [['id', 'pk'], ['product_id', 'fk', 'product'], ['version', 'number'], ['status', 'draft | active | retired'], ['effective_from', 'date']] },
  { id: 'requirement_group', name: 'Requirement group', domain: 'catalog',
    note: 'Every requirement in a group must pass. If any one group passes, the policy passes.',
    fields: [['id', 'pk'], ['policy_id', 'fk', 'policy'], ['name', 'text']] },
  { id: 'requirement', name: 'Requirement', domain: 'catalog',
    note: 'One test. Hard requirements knock a business out; soft ones only affect ranking.',
    fields: [
      ['id', 'pk'], ['policy_id', 'fk', 'policy'], ['group_id', 'fk', 'requirement_group'], ['left', 'operand', OPERAND],
      ['operator', '= | ≠ | < | ≤ | > | ≥ | in'], ['right', 'operand', OPERAND],
      ['severity', 'hard | soft'], ['status', 'active | inactive']
    ] },
  { id: 'pricing_rule', name: 'Pricing rule', domain: 'catalog',
    note: 'If the conditions hold, then these ranges apply. An estimate for pre-qualification; the lender’s real terms arrive as an offer.',
    fields: [
      ['id', 'pk'], ['product_id', 'fk', 'product'], ['priority', 'number'], ['version', 'number'],
      ['amount_min', 'value', ['calculation']], ['amount_max', 'value'], ['term_min', 'months'], ['term_max', 'months'],
      ['price_min', 'value'], ['price_max', 'value'], ['status', 'active | inactive']
    ] },
  { id: 'pricing_condition', name: 'Pricing condition', domain: 'catalog',
    note: 'The "if" side of a pricing rule. Same shape as a requirement.',
    fields: [
      ['id', 'pk'], ['pricing_rule_id', 'fk', 'pricing_rule'], ['left', 'operand', OPERAND],
      ['operator', '= | ≠ | < | ≤ | > | ≥ | in'], ['right', 'operand', OPERAND]
    ] },
  { id: 'fee', name: 'Fee', domain: 'catalog',
    note: 'Charges outside the financing cost. Set on the product; a pricing rule can override.',
    fields: [
      ['id', 'pk'], ['product_id', 'fk', 'product'], ['pricing_rule_id', 'fk?', 'pricing_rule'],
      ['fee_type', 'origination | prepayment | draw | maintenance | late'],
      ['calc_method', 'flat | % of principal | % of draw | % of balance | tiered'], ['amount', 'value', ['calculation']],
      ['trigger', 'at funding | per draw | monthly | on event'],
      ['collection', 'deducted from proceeds | financed | billed'],
      ['min_amount', 'money'], ['max_amount', 'money'], ['status', 'active | inactive']
    ] },

  /* ---------- Pipeline ---------- */
  { id: 'lead', name: 'Lead', domain: 'pipeline',
    note: 'The inbound record exactly as received, before it becomes a business. Keeps duplicates and junk out of Business.',
    fields: [
      ['id', 'pk'], ['partner_id', 'fk?', 'partner'], ['idempotency_key', 'text'], ['payload', 'as received'],
      ['channel', 'text'], ['campaign', 'text'], ['received_at', 'time'],
      ['dedupe_status', 'new | duplicate | rejected'], ['business_id', 'fk?', 'business'], ['contact_id', 'fk?', 'contact']
    ] },
  { id: 'application', name: 'Application', domain: 'pipeline',
    note: 'What the business is asking for. Answers given here are written as business values.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['lead_id', 'fk?', 'lead'], ['started_by', 'fk?', 'user'],
      ['requested_amount', 'money'], ['requested_term', 'months'], ['purpose', 'text'], ['urgency', 'text'],
      ['status', 'started | submitted | withdrawn | closed'], ['started_at', 'time'], ['submitted_at', 'time']
    ] },
  { id: 'opportunity', name: 'Opportunity', domain: 'pipeline',
    note: 'One business matched to one product. One application fans out to a short ranked list. A suggested opportunity is one the business did not ask for, such as a deposit account or a line of credit alongside an equipment loan.',
    fields: [
      ['id', 'pk'], ['application_id', 'fk?', 'application'], ['business_id', 'fk', 'business'],
      ['product_id', 'fk', 'product'], ['policy_id', 'fk', 'policy'],
      ['origin', 'requested | suggested'], ['rank', 'number'],
      ['status', 'matched | submitted | in review | offered | declined | funded | closed'],
      ['submitted_at', 'time'], ['decided_at', 'time']
    ] },
  { id: 'offer', name: 'Offer', domain: 'pipeline',
    note: 'The lender’s terms as an envelope: limits and ranges. An opportunity can have several over time.',
    fields: [
      ['id', 'pk'], ['opportunity_id', 'fk', 'opportunity'],
      ['offer_type', 'pre-qualification | pre-approval | approval | counter'],
      ['status', 'presented | viewed | accepted | declined | expired | withdrawn'],
      ['amount_min', 'value', ['calculation']], ['amount_max', 'value'], ['term_min', 'months'], ['term_max', 'months'],
      ['price', 'value'], ['price_type', 'as on product'], ['expires_at', 'time'], ['received_at', 'time'],
      ['entered_by', 'poly', ['user', 'api_client']]
    ] },
  { id: 'offer_fee', name: 'Offer fee', domain: 'pipeline',
    note: 'The fees the lender actually quoted, which can differ from the product’s standard fees.',
    fields: [
      ['id', 'pk'], ['offer_id', 'fk', 'offer'], ['fee_type', 'as on fee'], ['amount', 'value', ['calculation']],
      ['trigger', 'as on fee'], ['collection', 'as on fee']
    ] },
  { id: 'stipulation', name: 'Stipulation', domain: 'pipeline',
    note: 'A condition on an offer, such as three months of bank statements.',
    fields: [
      ['id', 'pk'], ['offer_id', 'fk', 'offer'], ['description', 'text'],
      ['status', 'open | satisfied | waived'], ['document_id', 'fk?', 'document']
    ] },
  { id: 'option', name: 'Option', domain: 'pipeline',
    note: 'One specific configuration inside an offer. At most one is selected, and selecting it accepts the offer.',
    fields: [
      ['id', 'pk'], ['offer_id', 'fk', 'offer'], ['amount', 'money'], ['term', 'months'], ['price', 'number'],
      ['payment_amount', 'money'], ['payment_frequency', 'daily | weekly | monthly'], ['total_cost', 'money'],
      ['estimated_apr', 'percent'], ['status', 'available | selected | expired']
    ] },
  { id: 'acquired_product', name: 'Acquired product', domain: 'pipeline',
    note: 'A live product being serviced, by the lender or by Bison on a lender\u2019s behalf. Final terms are copied here at funding because they can differ from the selected option.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['product_id', 'fk', 'product'], ['option_id', 'fk', 'option'],
      ['servicer_partner_id', 'fk?', 'partner'],
      ['status', 'active | paid off | delinquent | defaulted | closed'], ['funded_at', 'time'], ['funded_amount', 'money'],
      ['final_term', 'months'], ['final_price', 'number'], ['final_payment', 'money'],
      ['current_balance', 'money'], ['last_reported_at', 'time']
    ] },
  { id: 'collateral', name: 'Collateral', domain: 'pipeline',
    note: 'Ties an asset to a financing: the equipment an application is asking to finance, then the lien on it once the product is live.',
    fields: [
      ['id', 'pk'], ['asset_id', 'fk', 'asset'], ['application_id', 'fk?', 'application'],
      ['acquired_product_id', 'fk?', 'acquired_product'], ['role', 'being financed | pledged as security'],
      ['lien_position', 'number'], ['lien_filed_at', 'date'], ['released_at', 'date']
    ] },
  { id: 'commission', name: 'Commission', domain: 'pipeline',
    note: 'What Bison earns on a funded deal, under the partner agreement in force.',
    fields: [
      ['id', 'pk'], ['acquired_product_id', 'fk', 'acquired_product'], ['agreement_id', 'fk', 'partner_agreement'],
      ['amount', 'money'], ['status', 'expected | invoiced | received | clawed back'], ['due_at', 'date'], ['received_at', 'date']
    ] },

  /* ---------- Activity and records ---------- */
  { id: 'activity_type', name: 'Activity type', domain: 'records',
    note: 'The list of things that can happen, grouped by category.',
    fields: [
      ['id', 'pk'], ['key', 'text'],
      ['category', 'communication | document | status change | pipeline | credit | payment | servicing | access']
    ] },
  { id: 'activity', name: 'Activity', domain: 'records',
    note: 'One thin row per action on a business. Never updated, split by month, and points at the record that holds the detail.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['activity_type_id', 'fk', 'activity_type'], ['occurred_at', 'time'],
      ['actor_type', 'user | system | partner'], ['actor_id', 'poly', ['user', 'api_client']],
      ['subject_id', 'poly', ['opportunity', 'offer', 'communication', 'document', 'payment', 'source_pull']],
      ['payload', 'small extra detail']
    ] },
  { id: 'communication', name: 'Communication', domain: 'records',
    note: 'A call, text or email, with its content.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['contact_id', 'fk', 'contact'], ['user_id', 'fk?', 'user'],
      ['channel', 'call | text | email'], ['direction', 'inbound | outbound'], ['body_ref', 'text or recording'],
      ['outcome', 'text'], ['occurred_at', 'time']
    ] },
  { id: 'document', name: 'Document', domain: 'records',
    note: 'An uploaded or generated file.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['application_id', 'fk?', 'application'], ['document_type', 'text'],
      ['file_ref', 'file'], ['uploaded_by', 'fk?', 'user'], ['status', 'received | accepted | rejected'], ['uploaded_at', 'time']
    ] },
  { id: 'payment', name: 'Payment', domain: 'records',
    note: 'A payment on a live product, as reported by the lender.',
    fields: [
      ['id', 'pk'], ['acquired_product_id', 'fk', 'acquired_product'], ['amount', 'money'], ['due_at', 'date'],
      ['paid_at', 'date'], ['status', 'scheduled | paid | late | missed | returned'], ['reported_at', 'time']
    ] },

  /* ---------- Users and access ---------- */
  { id: 'user', name: 'User', domain: 'access',
    note: 'Someone who can log in. Internal or external; linked to a contact when they are one.',
    fields: [
      ['id', 'pk'], ['email', 'text'], ['name', 'text'], ['user_type', 'internal | external'],
      ['status', 'invited | active | disabled'], ['contact_id', 'fk?', 'contact'], ['last_login_at', 'time']
    ] },
  { id: 'role', name: 'Role', domain: 'access',
    note: 'Admin, developer, agent, analyst, member and others.',
    fields: [['id', 'pk'], ['name', 'text'], ['scope', 'internal | partner | business']] },
  { id: 'membership', name: 'Membership', domain: 'access',
    note: 'Gives a user a role, at a partner, at a business, or inside Bison when both are empty. This is what makes an external user a partner or a customer.',
    fields: [
      ['id', 'pk'], ['user_id', 'fk', 'user'], ['role_id', 'fk', 'role'],
      ['partner_id', 'fk?', 'partner'], ['business_id', 'fk?', 'business']
    ] },
  { id: 'api_client', name: 'API client', domain: 'access',
    note: 'A key for calling the API, with the scopes it is allowed.',
    fields: [
      ['id', 'pk'], ['name', 'text'], ['owner_user_id', 'fk', 'user'], ['partner_id', 'fk?', 'partner'],
      ['key_hash', 'text'], ['scopes', 'list'], ['status', 'active | revoked'], ['last_used_at', 'time']
    ] },
  { id: 'user_activity', name: 'User activity', domain: 'access',
    note: 'Sign-ins, API requests and configuration changes, such as who edited a policy. Actions on a business go in Activity.',
    fields: [
      ['id', 'pk'], ['user_id', 'fk?', 'user'], ['api_client_id', 'fk?', 'api_client'],
      ['event_type', 'login | logout | failed login | configuration change | API request'],
      ['object_id', 'poly', ['policy', 'pricing_rule', 'calculation']], ['ip', 'text'], ['occurred_at', 'time']
    ] }
];

export const DECISIONS = [
  ['Suggested opportunities are new in draft 3', 'Matching stays curated, but an opportunity can now be suggested as well as requested, and carries a rank. A business can hold several live products at once, so an equipment loan, a line of credit and a deposit account can all come from one lead.'],
  ['Bison can be a lender and a servicer', 'A partner is marked third party or Bison entity, and a live product names who services it. This covers the existing factoring business whichever way it is set up.'],
  ['Factoring will need invoice and customer tables', 'If the existing factoring business runs on this system, it needs the invoices being financed and the customers who owe them. Left out until we know how Bison does factoring today.'],
  ['Asset and collateral were added in draft 2', 'Added because equipment finance is the likely first product. An asset belongs to a business; collateral ties it to an application and later to the live product. An equipment vendor is a partner type, so a dealer can also be a lead source.'],
  ['Requirement and pricing condition are separate tables', 'They have the same shape. They could be one shared Condition table; two keeps each easier to read and query.'],
  ['Offer fees have their own table', 'The fees a lender quotes on a real offer can differ from the standard fees on the product.'],
  ['Raw datasets are not modelled', 'Aggregations read bank transactions and invoices. Those tables depend on which data vendors we choose.'],
  ['A data vendor is a partner and a source', 'The partner row holds the commercial relationship; the source row is what values cite.']
];

/* One link per field target. kind: 'one' (required), 'opt' (optional), 'ref' (operand, value or poly). */
export function links() {
  const out = [];
  for (const e of ENTITIES) {
    e.fields.forEach(function (f, i) {
      const type = f[1];
      const targets = f[2] ? [].concat(f[2]) : [];
      const kind = type === 'fk' ? 'one' : type === 'fk?' ? 'opt' : 'ref';
      for (const t of targets) out.push({ from: e.id, field: i, to: t, kind: kind });
    });
  }
  return out;
}
