/* Bison data model, draft 4. This file is the single source for the /bison/erd/ page: edit here, the page redraws.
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
  { id: 'money', name: 'Invoices and bank data', note: 'The raw money movements: invoices and payments from the invoicing network, and bank transactions from connected accounts or parsed statements. Large tables that are only ever added to.' },
  { id: 'credit', name: 'Credit and fraud checks', note: 'What comes back from bureaus and verification vendors, broken into its parts so each can feed a signal.' },
  { id: 'scoring', name: 'Signals and scoring', note: 'Bison\u2019s own scores. A signal is a business attribute; a score model combines signals; every score keeps the inputs that produced it.' },
  { id: 'catalog', name: 'Partners and products', note: 'Who we work with, what they offer, who qualifies and what it costs.' },
  { id: 'pipeline', name: 'Pipeline', note: 'One business moving from lead to a live product.' },
  { id: 'records', name: 'Activity and records', note: 'The timeline of everything that happens to a business, plus the records that carry real content.' },
  { id: 'work', name: 'Portal work', note: 'What the customer, partner and internal portals need on top of the pipeline: conversations, to-dos, closing, service and notifications.' },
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
      ['unit', 'text'], ['category', 'text'], ['kind', 'raw | derived | aggregate'], ['used_for', 'general | credit signal | fraud signal | pricing'],
      ['calculation_id', 'fk?', 'calculation'], ['aggregation_id', 'fk?', 'aggregation'], ['status', 'active | inactive']
    ] },
  { id: 'business_value', name: 'Business value', domain: 'core',
    note: 'One recorded fact. Rows are only ever added, so history is kept and the latest row from the most trusted source is the current value.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['attribute_id', 'fk', 'business_attribute'],
      ['value', 'typed by attribute'], ['period_start', 'date'], ['period_end', 'date'], ['recorded_at', 'time'],
      ['source_id', 'fk', 'source'], ['source_record_id', 'poly', ['source_pull', 'application', 'lead', 'calculation', 'aggregation', 'score']]
    ] },
  { id: 'source', name: 'Source', domain: 'core',
    note: 'Every place a value can come from. Precedence decides which source wins when two disagree.',
    fields: [
      ['id', 'pk'], ['name', 'text'],
      ['source_type', 'self-attested | bureau | bank data | invoicing network | statement parsing | fraud vendor | public record | partner | Bison calculation'],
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
    note: 'A function over raw records in a time window, such as returned payments in the past 30 days or average days for a customer to pay an invoice.',
    fields: [
      ['id', 'pk'], ['name', 'text'], ['version', 'number'], ['function', 'sum | count | average | min | max'],
      ['dataset', 'bank transactions | bank balances | invoices | invoice payments | credit tradelines | product payments'], ['filter', 'text'], ['window_days', 'number'],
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
      ['comp_model', '% of funded amount | flat per funded deal | per lead | share of ongoing fees'], ['rate', 'value', ['calculation']],
      ['performance_rate', 'percent'], ['performance_hurdle', '% of principal repaid'],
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
      ['origin', 'requested | suggested | renewal'], ['rank', 'number'],
      ['status', 'matched | underwriting | submitted | in review | offered | declined | funded | closed'],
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
      ['commission_type', 'funding | performance | ongoing share'],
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
    ] },
  /* ---------- Invoices and bank data ---------- */
  { id: 'counterparty', name: 'Counterparty', domain: 'money',
    note: 'The company on the other side of an invoice or payment, such as an operator. In factoring this is the customer who owes the money.',
    fields: [
      ['id', 'pk'], ['name', 'text'], ['counterparty_type', 'operator | buyer | payer | other'], ['external_ref', 'text'],
      ['business_id', 'fk?', 'business'], ['created_at', 'time']
    ] },
  { id: 'invoice', name: 'Invoice', domain: 'money',
    note: 'One invoice a business sent, as seen on the invoicing network.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['counterparty_id', 'fk', 'counterparty'], ['source_id', 'fk', 'source'],
      ['external_ref', 'text'], ['invoice_number', 'text'], ['amount', 'money'], ['submitted_at', 'time'], ['approved_at', 'time'],
      ['due_at', 'date'], ['status', 'submitted | approved | disputed | rejected | partly paid | paid'], ['paid_at', 'time']
    ] },
  { id: 'invoice_event', name: 'Invoice event', domain: 'money',
    note: 'Each step in an invoice’s life, including the payment request. Lets us measure how long approval and payment really take.',
    fields: [
      ['id', 'pk'], ['invoice_id', 'fk', 'invoice'],
      ['event_type', 'submitted | approved | disputed | payment requested | paid | rejected'], ['amount', 'money'], ['occurred_at', 'time']
    ] },
  { id: 'invoice_payment', name: 'Invoice payment', domain: 'money',
    note: 'Money coming back from a counterparty. One payment can cover several invoices.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['counterparty_id', 'fk', 'counterparty'], ['source_id', 'fk', 'source'],
      ['external_ref', 'text'], ['amount', 'money'], ['method', 'text'], ['paid_at', 'time']
    ] },
  { id: 'payment_allocation', name: 'Payment allocation', domain: 'money',
    note: 'Which invoices a payment settled, and how much of each.',
    fields: [['id', 'pk'], ['invoice_payment_id', 'fk', 'invoice_payment'], ['invoice_id', 'fk', 'invoice'], ['amount', 'money']] },
  { id: 'bank_connection', name: 'Bank connection', domain: 'money',
    note: 'A link to a bank through a data provider, or a set of uploaded statements sent for parsing. Needs the customer’s consent.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['source_id', 'fk', 'source'], ['consent_id', 'fk', 'consent'],
      ['institution', 'text'], ['method', 'live connection | parsed statements'],
      ['status', 'active | needs re-login | revoked'], ['connected_at', 'time'], ['last_synced_at', 'time']
    ] },
  { id: 'bank_account', name: 'Bank account', domain: 'money',
    note: 'One account found through a connection.',
    fields: [
      ['id', 'pk'], ['bank_connection_id', 'fk', 'bank_connection'], ['business_id', 'fk', 'business'],
      ['account_type', 'checking | savings | credit line | loan'], ['name', 'text'], ['mask', 'last 4 digits'],
      ['current_balance', 'money'], ['available_balance', 'money'], ['balance_at', 'time']
    ] },
  { id: 'bank_transaction', name: 'Bank transaction', domain: 'money',
    note: 'One line on a bank account. The same shape whether it came from a live connection or a parsed statement.',
    fields: [
      ['id', 'pk'], ['bank_account_id', 'fk', 'bank_account'], ['posted_at', 'date'], ['amount', 'money'], ['direction', 'in | out'],
      ['description', 'text'], ['category', 'text'], ['counterparty_name', 'text'], ['counterparty_id', 'fk?', 'counterparty'],
      ['pending', 'yes/no'], ['external_ref', 'text'], ['document_id', 'fk?', 'document']
    ] },
  { id: 'bank_balance', name: 'Bank balance', domain: 'money',
    note: 'The closing balance of an account on each day. Feeds average balance and days-negative signals.',
    fields: [['id', 'pk'], ['bank_account_id', 'fk', 'bank_account'], ['date', 'date'], ['balance', 'money']] },

  /* ---------- Credit and fraud checks ---------- */
  { id: 'credit_report', name: 'Credit report', domain: 'credit',
    note: 'One report from a bureau, on the business or on a person such as an owner or guarantor.',
    fields: [
      ['id', 'pk'], ['source_pull_id', 'fk', 'source_pull'], ['business_id', 'fk?', 'business'], ['contact_id', 'fk?', 'contact'],
      ['report_type', 'commercial | consumer'], ['pull_type', 'soft | hard'], ['reported_at', 'time'], ['file_ref', 'file']
    ] },
  { id: 'credit_score', name: 'Bureau score', domain: 'credit',
    note: 'A score supplied by the bureau, with its reason codes. Bison’s own scores live in Signals and scoring.',
    fields: [
      ['id', 'pk'], ['credit_report_id', 'fk', 'credit_report'], ['model_name', 'text'], ['value', 'number'],
      ['range_low', 'number'], ['range_high', 'number'], ['reason_codes', 'list']
    ] },
  { id: 'credit_tradeline', name: 'Tradeline', domain: 'credit',
    note: 'One credit account on a report: a loan, lease, card or supplier account.',
    fields: [
      ['id', 'pk'], ['credit_report_id', 'fk', 'credit_report'], ['creditor_name', 'text'], ['account_type', 'text'],
      ['opened_at', 'date'], ['closed_at', 'date'], ['credit_limit', 'money'], ['balance', 'money'], ['past_due_amount', 'money'],
      ['payment_status', 'current | 30 | 60 | 90+ days late | charged off'], ['worst_delinquency', 'text'],
      ['payment_history', 'month by month'], ['reported_at', 'date']
    ] },
  { id: 'credit_inquiry', name: 'Inquiry', domain: 'credit',
    note: 'Someone else checking this credit file.',
    fields: [['id', 'pk'], ['credit_report_id', 'fk', 'credit_report'], ['inquirer', 'text'], ['inquiry_type', 'soft | hard'], ['inquired_at', 'date']] },
  { id: 'credit_public_record', name: 'Public record', domain: 'credit',
    note: 'Bankruptcies, judgments, tax liens, collections and lien filings. Existing liens matter for equipment deals.',
    fields: [
      ['id', 'pk'], ['credit_report_id', 'fk', 'credit_report'],
      ['record_type', 'bankruptcy | judgment | tax lien | collection | lien filing'], ['filed_at', 'date'], ['amount', 'money'],
      ['status', 'open | released | satisfied'], ['filing_ref', 'text'], ['secured_party', 'text']
    ] },
  { id: 'identity_check', name: 'Verification check', domain: 'credit',
    note: 'One result from a verification or fraud vendor, on the business or a person.',
    fields: [
      ['id', 'pk'], ['source_pull_id', 'fk', 'source_pull'], ['business_id', 'fk?', 'business'], ['contact_id', 'fk?', 'contact'],
      ['check_type', 'business verification | identity | document | watchlist | bank account ownership | device'],
      ['result', 'pass | review | fail'], ['detail', 'text'], ['checked_at', 'time']
    ] },
  { id: 'device_session', name: 'Device session', domain: 'credit',
    note: 'The device and network behind a lead, sign-up or application. Raw material for fraud signals such as many applications from one device.',
    fields: [
      ['id', 'pk'], ['user_id', 'fk?', 'user'], ['lead_id', 'fk?', 'lead'], ['application_id', 'fk?', 'application'],
      ['ip', 'text'], ['device_fingerprint', 'text'], ['location', 'text'], ['started_at', 'time']
    ] },
  { id: 'fraud_case', name: 'Fraud case', domain: 'credit',
    note: 'A business flagged for a person to review, and what they concluded. Confirmed outcomes are what a fraud score learns from.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['application_id', 'fk?', 'application'], ['score_id', 'fk?', 'score'],
      ['status', 'open | cleared | confirmed fraud'], ['assigned_to', 'fk?', 'user'], ['finding', 'text'],
      ['opened_at', 'time'], ['closed_at', 'time']
    ] },

  /* ---------- Signals and scoring ---------- */
  { id: 'score_model', name: 'Score model', domain: 'scoring',
    note: 'A recipe for a Bison score. Versioned, and can run in test alongside the live one before it replaces it.',
    fields: [
      ['id', 'pk'], ['name', 'text'], ['purpose', 'credit | fraud | other'], ['method', 'scorecard | formula | statistical model'],
      ['version', 'number'], ['status', 'draft | testing | active | retired'], ['range_low', 'number'], ['range_high', 'number'],
      ['calculation_id', 'fk?', 'calculation'], ['created_by', 'fk?', 'user']
    ] },
  { id: 'score_model_input', name: 'Model input', domain: 'scoring',
    note: 'One signal a model uses. A signal is a business attribute, so anything from any source can feed a score.',
    fields: [
      ['id', 'pk'], ['score_model_id', 'fk', 'score_model'], ['attribute_id', 'fk', 'business_attribute'],
      ['weight', 'number'], ['required', 'yes/no'], ['if_missing', 'neutral points | cannot score']
    ] },
  { id: 'score_bin', name: 'Score bin', domain: 'scoring',
    note: 'For a scorecard: a range of a signal and the points it earns.',
    fields: [['id', 'pk'], ['score_model_input_id', 'fk', 'score_model_input'], ['range_from', 'number'], ['range_to', 'number'], ['points', 'number']] },
  { id: 'score_band', name: 'Score band', domain: 'scoring',
    note: 'Named ranges of a score, such as A to E or low, medium and high risk.',
    fields: [['id', 'pk'], ['score_model_id', 'fk', 'score_model'], ['name', 'text'], ['range_from', 'number'], ['range_to', 'number']] },
  { id: 'score', name: 'Score', domain: 'scoring',
    note: 'One score for one business at one time. A live score is also written as a business value, so policies and pricing rules can use it.',
    fields: [
      ['id', 'pk'], ['score_model_id', 'fk', 'score_model'], ['business_id', 'fk', 'business'], ['application_id', 'fk?', 'application'],
      ['value', 'number'], ['band_id', 'fk?', 'score_band'], ['mode', 'live | test'], ['computed_at', 'time']
    ] },
  { id: 'score_factor', name: 'Score factor', domain: 'scoring',
    note: 'What each input contributed to a score, pointing at the exact value used. This is how a score is explained to a customer, a lender or a regulator.',
    fields: [
      ['id', 'pk'], ['score_id', 'fk', 'score'], ['score_model_input_id', 'fk', 'score_model_input'],
      ['business_value_id', 'fk?', 'business_value'], ['points', 'number'], ['rank', 'number']
    ] },

  /* ---------- Portal work ---------- */
  { id: 'underwriting_review', name: 'Underwriting review', domain: 'work',
    note: 'Bison’s own look at a deal before it goes to a lender.',
    fields: [
      ['id', 'pk'], ['opportunity_id', 'fk', 'opportunity'], ['underwriter_id', 'fk', 'user'], ['score_id', 'fk?', 'score'],
      ['recommendation', 'approve | decline | refer'], ['notes', 'text'], ['decided_at', 'time']
    ] },
  { id: 'message', name: 'Message', domain: 'work',
    note: 'A note or message on a business or a deal. Visibility decides which portals show it.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk', 'business'], ['opportunity_id', 'fk?', 'opportunity'], ['author_id', 'fk', 'user'],
      ['visibility', 'internal only | shared with partner | shared with customer'], ['body', 'text'], ['sent_at', 'time']
    ] },
  { id: 'task', name: 'Task', domain: 'work',
    note: 'Who needs to do what next. Drives the work queues inside Bison and the "action needed" prompts for customers and partners.',
    fields: [
      ['id', 'pk'], ['business_id', 'fk?', 'business'], ['about', 'poly', ['opportunity', 'stipulation', 'closing', 'service_request', 'fraud_case']],
      ['title', 'text'], ['assigned_to', 'fk?', 'user'], ['due_at', 'time'], ['status', 'open | done | cancelled']
    ] },
  { id: 'closing', name: 'Closing', domain: 'work',
    note: 'The steps between an accepted offer and money moving: the agreement, signatures and funding.',
    fields: [
      ['id', 'pk'], ['opportunity_id', 'fk', 'opportunity'], ['option_id', 'fk', 'option'], ['agreement_document_id', 'fk?', 'document'],
      ['status', 'preparing | out for signature | signed | funded | cancelled'], ['funding_method', 'text'],
      ['signed_at', 'time'], ['funded_at', 'time']
    ] },
  { id: 'signature', name: 'Signature', domain: 'work',
    note: 'One person’s signature on a closing.',
    fields: [
      ['id', 'pk'], ['closing_id', 'fk', 'closing'], ['contact_id', 'fk', 'contact'],
      ['status', 'requested | signed | declined'], ['signed_at', 'time'], ['ip', 'text']
    ] },
  { id: 'service_request', name: 'Service request', domain: 'work',
    note: 'A customer asking for something on a live product, routed to Bison or to the lender.',
    fields: [
      ['id', 'pk'], ['acquired_product_id', 'fk', 'acquired_product'], ['business_id', 'fk', 'business'],
      ['request_type', 'payoff quote | payment change | question | hardship | other'], ['routed_to_partner_id', 'fk?', 'partner'],
      ['opened_by', 'fk?', 'user'], ['status', 'open | waiting | resolved'], ['opened_at', 'time'], ['resolved_at', 'time']
    ] },
  { id: 'notification', name: 'Notification', domain: 'work',
    note: 'What was sent to whom, and whether it arrived.',
    fields: [
      ['id', 'pk'], ['user_id', 'fk?', 'user'], ['contact_id', 'fk?', 'contact'], ['channel', 'email | text | portal'],
      ['template', 'text'], ['about', 'poly', ['opportunity', 'offer', 'task', 'service_request']],
      ['status', 'sent | delivered | opened | failed'], ['sent_at', 'time']
    ] }
];

export const DECISIONS = [
  ['Signals are business attributes', 'There is no separate signal table. A fraud or credit signal is a derived or aggregate business attribute, so one mechanism records every data point, its time and its source, and any signal can be used in a policy, a pricing rule or a score.'],
  ['Scores are explainable by design', 'Every score keeps the contribution of each input and the exact value used. That supports telling a declined applicant why, and showing a lender what is behind a Bison score.'],
  ['Counterparty serves invoicing and factoring', 'The operator who pays an invoice on the network is the same record factoring needs as the customer who owes the money.'],
  ['People have credit reports too', 'A report can be on a business or on an owner. Raw report data stays on the person; what policies use is rolled up to a business value such as primary owner score.'],
  ['The raw tables will be very large', 'Invoices, bank transactions and tradelines for tens of thousands of businesses should sit in their own store, added to and never edited, like Activity.'],
  ['Data rights need confirming', 'What the invoicing agreement allows the data to be used for (lending offers, scoring, sharing with lenders) decides how much of this can be switched on.'],
  ['Requirement and pricing condition are separate tables', 'They have the same shape. They could be one shared Condition table; two keeps each easier to read and query.'],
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
