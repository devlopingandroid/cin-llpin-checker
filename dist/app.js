import {validateBatch, SAMPLE} from './validator.js';

const $ = id => document.getElementById(id);
const input=$('identifiers'), form=$('checker'), filter=$('filter');
const PAGE_SIZE=25;
let batch=null, page=1, revision=0;

// User-controlled strings always enter the DOM as text, never HTML.
function element(tag, text, className) {
  const node=document.createElement(tag);
  if (text!==undefined) node.textContent=text;
  if (className) node.className=className;
  return node;
}
function countInput() {
  const count=input.value.split(/\r\n|\n|\r/).filter(line=>line.trim()).length;
  $('input-count').textContent=`${count.toLocaleString('en-IN')} identifier${count===1?'':'s'}`;
}
function clearResults() {
  batch=null; page=1;
  $('result-list').replaceChildren();
  $('empty-state').hidden=false;
  $('result-controls').hidden=true;
  $('pagination').hidden=true;
  $('no-results').hidden=true;
  $('results-caption').textContent='';
  $('form-message').textContent='';
}
input.addEventListener('input', () => {
  revision++; countInput();
  if (batch) {
    clearResults();
    $('results-caption').textContent='Input changed. Check identifiers to refresh results.';
    $('announcement').textContent='Input changed. Previous results cleared.';
  }
  $('form-message').textContent='';
  input.removeAttribute('aria-invalid');
});
$('sample').addEventListener('click',()=>{
  revision++; input.value=SAMPLE; countInput(); clearResults();
  $('announcement').textContent='Sample loaded. Select Check identifiers.';
  input.removeAttribute('aria-invalid'); input.focus();
});
$('clear').addEventListener('click',()=>{
  revision++; input.value='';countInput();clearResults();filter.value='all';
  input.removeAttribute('aria-invalid');$('announcement').textContent='Input and results cleared.';input.focus();
});
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const thisRevision=++revision;
  const value=input.value;
  if (!value.trim()) {
    clearResults();$('form-message').textContent='Enter at least one CIN or LLPIN, or select Try sample.';
    input.setAttribute('aria-invalid','true');input.focus();return;
  }
  $('check-button').disabled=true;$('check-button').textContent='Checking…';
  document.querySelector('.results-panel').setAttribute('aria-busy','true');
  // Yield once so the browser can paint the busy state before processing.
  await new Promise(resolve=>setTimeout(resolve,0));
  try {
    if (thisRevision!==revision) return;
    batch=validateBatch(value);page=1;filter.value='all';
    $('form-message').textContent='';input.removeAttribute('aria-invalid');
    $('empty-state').hidden=true;$('result-controls').hidden=false;
    $('total-count').textContent=batch.total;
    $('valid-count').textContent=batch.valid;
    $('invalid-count').textContent=batch.invalid;
    $('results-caption').textContent=`${batch.blankLines} blank line${batch.blankLines===1?'':'s'} skipped · ${batch.duplicates} duplicate${batch.duplicates===1?'':'s'} retained`;
    render();
    $('announcement').textContent=`${batch.total} checked: ${batch.valid} format valid, ${batch.invalid} invalid. ${batch.duplicates} duplicates retained. No official records verified.`;
    $('results-title').focus();
  } catch(error) {
    clearResults();$('form-message').textContent=error.message;input.setAttribute('aria-invalid','true');input.focus();
  } finally {
    $('check-button').disabled=false;$('check-button').textContent='Check identifiers';
    document.querySelector('.results-panel').setAttribute('aria-busy','false');
  }
});
function identifierCode(result) {
  if (!result.valid || result.kind !== 'Company') return element('code',result.normalized);

  // Match the six positions shown in the format guide.
  const code = element('code',undefined,'segmented-code');
  const boundaries = [0,1,6,8,12,15,21];
  boundaries.slice(1).forEach((end,index)=>{
    code.append(element('span',result.normalized.slice(boundaries[index],end)));
  });
  return code;
}

function card(result, expand) {
  const details=element('details',undefined,'result');details.open=expand;
  const summary=element('summary');
  const identity=element('span',undefined,'result-id');
  identity.append(identifierCode(result));
  identity.append(element('span',`Line ${result.line} · ${result.kind}${result.duplicateOf?` · Duplicate of line ${result.duplicateOf}`:''}`,'line-meta'));
  summary.append(identity,element('span',result.valid?'Format valid':'Invalid',`badge${result.valid?'':' invalid'}`));
  const body=element('div',undefined,'result-body');
  if (result.errors.length) {
    const errors=element('ul',undefined,'errors');
    result.errors.forEach(error=>errors.append(element('li',error.message)));body.append(errors);
  }
  if (result.fields) {
    const fields=element('dl',undefined,'fields');
    Object.entries(result.fields).forEach(([label,value])=>{
      const pair=element('div');pair.append(element('dt',label),element('dd',value));fields.append(pair);
    });body.append(fields);
  }
  if (result.original!==result.normalized) body.append(element('p',`Original input: ${result.original}`,'original'));
  if (result.notes.length) {
    const notes=element('ul',undefined,'notes');result.notes.forEach(note=>notes.append(element('li',note)));body.append(notes);
  }
  details.append(summary,body);return details;
}
function render() {
  if (!batch) return;
  const visible=batch.results.filter(result=>filter.value==='all' ||
    (filter.value==='invalid'&&!result.valid) || (filter.value==='valid'&&result.valid) ||
    (filter.value==='duplicates'&&result.duplicateOf!==null));
  const pages=Math.max(1,Math.ceil(visible.length/PAGE_SIZE));page=Math.min(page,pages);
  const start=(page-1)*PAGE_SIZE;
  const fragment=document.createDocumentFragment();
  visible.slice(start,start+PAGE_SIZE).forEach(result=>fragment.append(card(result,visible.length===1)));
  $('result-list').replaceChildren(fragment);
  $('no-results').hidden=visible.length!==0;
  $('pagination').hidden=visible.length===0;
  const range = visible.length
    ? `Showing ${start+1}–${Math.min(start+PAGE_SIZE,visible.length)} of ${visible.length} matching results`
    : 'Showing 0 matching results';
  $('visible-range').textContent=range;
  $('page-status').textContent=`Page ${page} of ${pages}`;
  $('invalid-only').setAttribute('aria-pressed',String(filter.value==='invalid'));
  $('previous').disabled=page===1;$('next').disabled=page===pages;
}
function applyFilter() {
  page=1;
  render();
  $('announcement').textContent=$('visible-range').textContent;
}
filter.addEventListener('change',applyFilter);
$('invalid-only').addEventListener('click',()=>{
  filter.value=filter.value==='invalid'?'all':'invalid';
  applyFilter();
});
$('previous').addEventListener('click',()=>{page--;render();$('results-title').focus();$('announcement').textContent=$('page-status').textContent;});
$('next').addEventListener('click',()=>{page++;render();$('results-title').focus();$('announcement').textContent=$('page-status').textContent;});
