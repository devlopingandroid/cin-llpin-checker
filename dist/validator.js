// Pure functions: no DOM, network, or storage. See docs/RESEARCH.md for sources.
export const STATES = Object.freeze({
  AN:'Andaman and Nicobar Islands', AP:'Andhra Pradesh', AR:'Arunachal Pradesh',
  AS:'Assam', BR:'Bihar', CH:'Chandigarh', CT:'Chhattisgarh',
  DN:'Dadra and Nagar Haveli (legacy territory)', DD:'Daman and Diu (legacy territory)',
  DL:'Delhi', GA:'Goa', GJ:'Gujarat', HR:'Haryana', HP:'Himachal Pradesh',
  JK:'Jammu and Kashmir', JH:'Jharkhand', KA:'Karnataka', KL:'Kerala',
  LD:'Lakshadweep', MP:'Madhya Pradesh', MH:'Maharashtra', MN:'Manipur',
  ML:'Meghalaya', MZ:'Mizoram', NL:'Nagaland', OR:'Odisha (Orissa code)',
  PY:'Puducherry', PB:'Punjab', RJ:'Rajasthan', SK:'Sikkim', TN:'Tamil Nadu',
  TG:'Telangana', TR:'Tripura', UP:'Uttar Pradesh', UR:'Uttarakhand (Uttaranchal code)',
  WB:'West Bengal', PN:'Maharashtra (Pune jurisdiction code)'
});
export const COMPANY_TYPES = Object.freeze({
  PLC:'Public limited company', PTC:'Private limited company', OPC:'One person company',
  NPL:'Not-for-profit licence company', GOI:'Government of India company',
  SGC:'State government company', FTC:'Foreign subsidiary classification (private)',
  FLC:'FLC classification - meaning requires record verification',
  GAP:'Association / guarantee company (public)', GAT:'Association / guarantee company (private)',
  ULL:'Unlimited liability company (public)', ULT:'Unlimited liability company (private)',
  PUB:'Public company (legacy description; verify MCA record)'
});
export const NOT_ENCODED = 'Not encoded in LLPIN';
export const SAMPLE = 'L17110MH1973PLC019786\nAAA-0001\nU74999RJ1857PLC000649\nU72900ZZ2020PTC123456';
export const MAX_LINES = 10000;

export function normalizeIdentifier(raw) {
  // ASCII-only case conversion avoids turning Unicode lookalikes into valid IDs.
  return raw.trim().replace(/[a-z]/g, letter => letter.toUpperCase());
}

export function validateIdentifier(raw, {currentYear = new Date().getFullYear()} = {}) {
  if (!Number.isInteger(currentYear) || currentYear < 1 || currentYear > 9999) {
    throw new RangeError('currentYear must be an integer between 1 and 9999.');
  }
  const normalized = normalizeIdentifier(raw);
  const result = {original:raw, normalized, kind:'Unknown', valid:false, errors:[], notes:[], fields:null};
  const fail = (code, message) => result.errors.push({code, message});
  if (!normalized) { fail('empty', 'Enter a CIN or LLPIN.'); return result; }
  if (normalized !== raw) result.notes.push('Surrounding whitespace trimmed and/or ASCII lowercase converted to uppercase.');
  if (/\s/.test(normalized)) fail('internal-whitespace', 'Remove spaces or tabs inside the identifier; only surrounding whitespace is trimmed.');
  if (/[^A-Z0-9-]/.test(normalized)) fail('characters', 'Use ASCII letters A-Z, digits 0-9, and the LLPIN hyphen (-) only. Check for Unicode lookalikes or pasted punctuation.');

  // FLLPIN is a distinct identifier, not a domestic LLPIN variant we can certify.
  if (/^F[A-Z]{3}-\d{4}$/.test(normalized)) {
    result.kind = 'Foreign LLP';
    fail('unsupported-fllpin', 'This resembles an FLLPIN (foreign LLP identifier). This prototype validates domestic LLPINs only; verify it with MCA.');
    return result;
  }
  const llpCandidate = normalized.includes('-') || /^[A-Z]{1,4}\d{1,5}$/.test(normalized);
  if (llpCandidate) {
    result.kind = 'LLP';
    if (normalized.length !== 8) fail('llpin-length', `LLPIN must be 8 characters including the hyphen (AAA-1234); received ${normalized.length}.`);
    if (!/^[A-Z]{3}/.test(normalized)) fail('llpin-prefix', 'LLPIN must begin with exactly 3 ASCII letters.');
    if (normalized[3] !== '-') fail('llpin-hyphen', 'Place an ASCII hyphen (-) after the first 3 letters: AAA-1234.');
    if (!/^\d{4}$/.test(normalized.slice(4))) fail('llpin-number', 'LLPIN must end with exactly 4 digits after the hyphen.');
    if (!/^[A-Z]{3}-\d{4}$/.test(normalized) && !result.errors.length) fail('llpin-format', 'Use the domestic LLPIN format AAA-1234.');
    if (/^[A-Z]{3}-0000$/.test(normalized)) result.notes.push('The numeric part is all zeroes. Allocation is not checked; verify with MCA.');
    if (!result.errors.length) result.fields = {
      'Entity':'Limited liability partnership', 'Listing status':NOT_ENCODED,
      'State / jurisdiction':NOT_ENCODED, 'Incorporation year':NOT_ENCODED,
      'Entity type':'Limited liability partnership', 'Series':normalized.slice(0,3),
      'Number segment':normalized.slice(4)
    };
  } else if (normalized.length >= 16 || /^[LU]\d/.test(normalized)) {
    result.kind = 'Company';
    if (normalized.length !== 21) {
      fail('cin-length', `CIN must be exactly 21 characters; received ${normalized.length}. Check for missing or extra characters.`);
    } else {
      const listing=normalized[0], industry=normalized.slice(1,6), state=normalized.slice(6,8);
      const year=normalized.slice(8,12), type=normalized.slice(12,15), registration=normalized.slice(15);
      if (!/^[LU]$/.test(listing)) fail('listing', 'Character 1 must be L (listed) or U (unlisted).');
      if (!/^\d{5}$/.test(industry)) fail('industry', 'Characters 2-6 must be a 5-digit industry code; keep leading zeroes.');
      if (!Object.hasOwn(STATES,state)) fail('state', `Characters 7-8: "${state}" is not a supported researched state/jurisdiction code. Check the source identifier or verify with MCA; do not substitute a vehicle/GST state code.`);
      if (!/^\d{4}$/.test(year) || Number(year) === 0 || Number(year) > currentYear) fail('year', `Characters 9-12 must be a non-zero 4-digit incorporation year no later than ${currentYear}.`);
      if (!Object.hasOwn(COMPANY_TYPES,type)) fail('classification', `Characters 13-15: "${type}" is not a supported researched company classification. Check the code or verify with MCA.`);
      if (!/^\d{6}$/.test(registration)) fail('registration', 'Characters 16-21 must be a 6-digit registration-number segment; keep leading zeroes.');
      if (!result.errors.length) {
        result.fields = {'Entity':'Company', 'Listing status': listing==='L'?'Listed (encoded indicator)':'Unlisted (encoded indicator)',
          'State / jurisdiction':`${STATES[state]} (${state})`, 'Incorporation year':year,
          'Company type':`${COMPANY_TYPES[type]} (${type})`, 'Industry code':industry,
          'Registration number':registration};
        result.notes.push('Industry code checked for 5-digit structure only; activity and code allocation are not verified.');
        if (['OR','UR','PN','DN','DD'].includes(state)) result.notes.push('Historical or jurisdiction-specific code retained as supplied. This is not a check of the current registered office.');
        if (Number(year)<1857) result.notes.push('Year predates the earliest MCA example located in this research (1857). Format accepted; verify the record.');
        if (['FLC','PUB'].includes(type)) result.notes.push('Sources differ or use legacy terminology for this classification. Confirm the legal form and ownership in MCA records.');
        if (registration==='000000') result.notes.push('Registration segment is all zeroes. No authoritative allocation rule was established; verify with MCA.');
      }
    }
  } else {
    fail('unrecognised', 'Use a 21-character CIN (for example L17110MH1973PLC019786) or an 8-character LLPIN (AAA-1234). Enter one identifier per line.');
  }
  result.valid = result.errors.length===0;
  return result;
}

export function validateBatch(text, options = {}) {
  const lines = text.split(/\r\n|\n|\r/);
  if (lines.length > MAX_LINES) throw new RangeError(`This prototype accepts up to ${MAX_LINES.toLocaleString('en-IN')} physical lines per batch. Split the input into smaller batches; no entries were processed.`);
  const seen = new Map();
  let blankLines=0;
  const results=[];
  lines.forEach((original,index) => {
    if (!original.trim()) { blankLines++; return; }
    const result={...validateIdentifier(original,options),line:index+1,duplicateOf:null};
    if (seen.has(result.normalized)) {
      result.duplicateOf=seen.get(result.normalized);
      result.notes.push(`Duplicate of line ${result.duplicateOf}; kept as a separate result.`);
    } else seen.set(result.normalized,index+1);
    results.push(result);
  });
  return {results, blankLines, total:results.length, valid:results.filter(r=>r.valid).length,
    invalid:results.filter(r=>!r.valid).length, duplicates:results.filter(r=>r.duplicateOf!==null).length};
}
