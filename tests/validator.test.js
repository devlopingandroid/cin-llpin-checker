import test from 'node:test';
import assert from 'node:assert/strict';
import {validateIdentifier as check,validateBatch,STATES,COMPANY_TYPES,NOT_ENCODED,MAX_LINES} from '../dist/validator.js';

const fixed={currentYear:2026};
const base='L17110MH1973PLC019786';
const replace=(start,length,value)=>base.slice(0,start)+value+base.slice(start+length);
const has=(input,code)=>assert.ok(check(input,fixed).errors.some(error=>error.code===code),`${input} must fail ${code}`);

test('assignment CIN: decode all fields and preserve leading zeroes',()=>{
  const result=check(base,fixed);
  assert.equal(result.valid,true);assert.equal(result.kind,'Company');
  assert.deepEqual(result.fields,{'Entity':'Company','Listing status':'Listed (encoded indicator)',
    'State / jurisdiction':'Maharashtra (MH)','Incorporation year':'1973','Company type':'Public limited company (PLC)',
    'Industry code':'17110','Registration number':'019786'});
});
test('MCA historical examples: 1857, PN and 99999 are not rejected',()=>{
  for (const id of ['U74999RJ1857PLC000649','U22211PN1872PTC000006','L99999MH1863PLC000002']) assert.equal(check(id,fixed).valid,true,id);
  assert.match(check('U22211PN1872PTC000006',fixed).fields['State / jurisdiction'],/Maharashtra.*Pune/);
});
test('MCA 2009 LLP example and assignment LLP example',()=>{
  for (const id of ['AAA-0001','AAA-1234']) {
    const result=check(id,fixed);assert.equal(result.valid,true);assert.equal(result.kind,'LLP');
    assert.equal(result.fields['State / jurisdiction'],NOT_ENCODED);
    assert.equal(result.fields['Incorporation year'],NOT_ENCODED);
    assert.equal(result.fields['Listing status'],NOT_ENCODED);
    assert.equal(result.fields['Number segment'],id.slice(4));
    assert.equal(Object.hasOwn(result.fields,'Company name'),false);
  }
});
test('both listing indicators supported; other letters rejected',()=>{
  assert.equal(check(replace(0,1,'U'),fixed).valid,true);has(replace(0,1,'X'),'listing');
});
test('incorrect CIN lengths do not produce guessed field values',()=>{
  for(const id of [base.slice(0,-1),base+'0',base.slice(0,16)]) {
    has(id,'cin-length');assert.equal(check(id,fixed).fields,null);
  }
});
test('industry is five ASCII digits, not an assumed modern NIC lookup',()=>{
  has(replace(1,5,'17A10'),'industry');
  assert.equal(check(replace(1,5,'00000'),fixed).valid,true);
  assert.match(check(base,fixed).notes.join(' '),/structure only/);
});
test('unknown, numeric and prototype-property state codes rejected',()=>{
  has(replace(6,2,'ZZ'),'state');has(replace(6,2,'27'),'state');
  for(const code of Object.keys(STATES)) assert.equal(check(replace(6,2,code),fixed).valid,true,code);
});
test('historical state codes retained without applying state formation year',()=>{
  for(const code of ['OR','UR','PN','DN','DD']) {
    const result=check(replace(6,2,code),fixed);assert.equal(result.valid,true);
    assert.match(result.notes.join(' '),/Historical/);
  }
  // MCA published TG2011, earlier than Telangana state formation: do not reject it.
  assert.equal(check('U72300TG2011PTC074000',fixed).valid,true);
});
test('unverified modern aliases do not silently become researched CIN codes',()=>{
  for(const code of ['TS','OD','UK','UT','LA','CG']) has(replace(6,2,code),'state');
});
test('year rejects non-digits, zero and future; controllable clock',()=>{
  has(replace(8,4,'19A3'),'year');has(replace(8,4,'0000'),'year');has(replace(8,4,'2027'),'year');
  assert.equal(check(replace(8,4,'2026'),fixed).valid,true);
  assert.equal(check(replace(8,4,'2027'),{currentYear:2027}).valid,true);
  assert.equal(check(replace(8,4,'2026'),{currentYear:2025}).valid,false);
  assert.throws(()=>check(base,{currentYear:NaN}),RangeError);
});
test('no invented statutory earliest year: pre-1857 gets a caution',()=>{
  const result=check(replace(8,4,'1800'),fixed);assert.equal(result.valid,true);
  assert.match(result.notes.join(' '),/predates.*1857/);
});
test('classification codes, legacy PUB and disputed FLC',()=>{
  for(const code of Object.keys(COMPANY_TYPES)) assert.equal(check(replace(12,3,code),fixed).valid,true,code);
  has(replace(12,3,'XYZ'),'classification');has(replace(12,3,'P1C'),'classification');
  assert.match(check(replace(12,3,'FLC'),fixed).notes.join(' '),/Sources differ/);
});
test('registration segment is six digits and remains a string',()=>{
  has(replace(15,6,'01978A'),'registration');
  assert.equal(check(base,fixed).fields['Registration number'],'019786');
  const zeros=check(replace(15,6,'000000'),fixed);assert.equal(zeros.valid,true);
  assert.match(zeros.notes.join(' '),/all zeroes/);
});
test('independent segment errors are reported together',()=>{
  const result=check('X17A10ZZ20A0XYZ01978A',fixed);
  assert.equal(result.valid,false);assert.equal(result.errors.length,6);
  assert.equal(result.fields,null);
});
test('LLPIN malformed prefix, hyphen, suffix and length',()=>{
  for(const id of ['AA-1234','AAAA-1234','AAA1234','AAA-123','AAA-12345','AAA-12A4','1AA-1234','AAA--1234']) assert.equal(check(id,fixed).valid,false,id);
  has('AAA1234','llpin-hyphen');has('AAA-12A4','llpin-number');has('1AA-1234','llpin-prefix');
});
test('foreign LLP pattern is recognised as separate and unsupported',()=>{
  const result=check('FAAA-1234',fixed);assert.equal(result.valid,false);
  assert.equal(result.kind,'Foreign LLP');assert.equal(result.errors[0].code,'unsupported-fllpin');assert.equal(result.fields,null);
});
test('LLPIN zero sequence not declared an allocation; no invented metadata',()=>{
  const result=check('AAA-0000',fixed);assert.equal(result.valid,true);
  assert.match(result.notes.join(' '),/Allocation is not checked/);
});
test('whitespace, ASCII lowercase and original context',()=>{
  const original=' \t'+base.toLowerCase()+'  ';
  const result=check(original,fixed);assert.equal(result.valid,true);
  assert.equal(result.original,original);assert.equal(result.normalized,base);
  assert.equal(check('\u00a0aaa-0001\u00a0',fixed).valid,true);
  assert.equal(check(base.slice(0,6)+' '+base.slice(6),fixed).valid,false);
  has('AAA-12 4','internal-whitespace');
});
test('blank lines skipped, CRLF/CR handled, duplicates retained and numbered',()=>{
  const result=validateBatch('\r\n '+base.toLowerCase()+' \r\n\t\r\nAAA-0001\r'+base+'\n',fixed);
  assert.equal(result.total,3);assert.equal(result.blankLines,3);assert.equal(result.duplicates,1);
  assert.deepEqual(result.results.map(r=>r.line),[2,4,5]);assert.equal(result.results[2].duplicateOf,2);
});
test('empty and whitespace-only batches have no results',()=>{
  for(const value of ['',' \t\r\n\n']) assert.equal(validateBatch(value,fixed).total,0);
});
test('mixed batch includes every nonblank result and correct counts',()=>{
  const batch=validateBatch(base+'\nAAA-0001\nHELLO\nAAA-0001',fixed);
  assert.equal(batch.total,4);assert.equal(batch.valid,3);assert.equal(batch.invalid,1);assert.equal(batch.duplicates,1);
});
test('500-line batch retains order, errors, duplicates and original line numbers',()=>{
  const lines=Array.from({length:500},(_,i)=>i%3===0?base:i%3===1?'AAA-0001':'<script>alert(1)</script>');
  const batch=validateBatch(lines.join('\n'),fixed);
  assert.equal(batch.total,500);assert.equal(batch.valid,334);assert.equal(batch.invalid,166);
  assert.equal(batch.results.at(-1).line,500);
  assert.deepEqual(batch.results.map(r=>r.original),lines);
});
test('HTML-like input stays data; Unicode lookalikes are not normalised into ASCII',()=>{
  const html='<img src=x onerror=alert(1)>';
  assert.equal(check(html,fixed).original,html);assert.equal(check(html,fixed).valid,false);
  for(const id of ['AAA–1234','ＡAA-1234','AAA-１２３４','AſA-1234','AAA-12\u200b34']) assert.equal(check(id,fixed).valid,false,id);
});
test('explicit batch bound rejects entire oversized batch without silent truncation',()=>{
  assert.equal(validateBatch(Array(MAX_LINES).fill('AAA-0001').join('\n'),fixed).total,MAX_LINES);
  assert.throws(()=>validateBatch(Array(MAX_LINES+1).fill('AAA-0001').join('\n'),fixed),/no entries were processed/);
});
