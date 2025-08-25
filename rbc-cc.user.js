// ==UserScript==
// @name         RBC CC Total +10k (visual)
// @namespace    vis.local
// @version      1.0
// @description  Adds $10,000 to the displayed Credit Cards total (front-end only).
// @match        https://www1.royalbank.com/*
// @grant        none
// ==/UserScript==

(function(){'use strict';
const _a=atob,_b=(s)=>_a(s),_c=document,_d=(q,n=_c)=>n.querySelectorAll(q),
_e=(x)=>Array.from(x),_f=(re,t)=>re.test(t),_g=(n)=>n&&n.textContent?n.textContent.trim():"",
_h=(n)=>n.toLocaleString(void 0,{minimumFractionDigits:2,maximumFractionDigits:2});

const _KEY=_b('Q3JlZGl0IENhcmRz'); // "Credit Cards"
const _MSG1=_b('Q291bGQgbm90IGZpbmQgdGhlIENyZWRpdCBDYXJkcyBzZWN0aW9uLg==');
const _MSG2=_b('VW5hYmxlIHRvIGxvY2F0ZSB0aGUgdG90YWwgZWxlbWVudC4=');
const _MSG3=_b('Q291bGQgbm90IHBhcnNlIGV4aXN0aW5nIGFtb3VudC4=');
const _DONE=_b('Q3JlZGl0IENhcmRzIHRvdGFsIHVwZGF0ZWQgc3VjY2Vzc2Z1bGx5Lg==');

const _reHdr=new RegExp(_KEY,'i');
const _reAmt=/(-?\$?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)(.*)/;
const _ADD=1e4; // 10000

let _lastText='';

function _tweak(root){
  const hdr=_e(_d('h1,h2,h3,div,span',root)).find(el=>_f(_reHdr,_g(el)));
  if(!hdr){console.warn(_MSG1);return false;}
  const block=hdr.closest('section,div')||hdr.parentElement||hdr;
  // look for an element near header that contains a money-like value
  const kids=_e(block.querySelectorAll('span,div,p,strong,em'));
  const tgt=kids.find(el=>/\$\s*-?\d|-\$/.test(el.textContent));
  if(!tgt){console.warn(_MSG2);return false;}

  const txt=_g(tgt);
  if(txt===_lastText) return true; // debounce identical runs
  const m=txt.match(_reAmt);
  if(!m){console.warn(_MSG3);return false;}

  const base=parseFloat(m[2].replace(/,/g,''));
  const val=_h(base+_ADD);
  tgt.textContent=(m[1]||'$')+val+(m[3]||'');
  _lastText=tgt.textContent;
  // also try updating immediate siblings that might mirror the total
  let sib=tgt.parentElement;
  if(sib){
    _e(sib.querySelectorAll('*')).forEach(el=>{
      const s=el.textContent;
      if(_reAmt.test(s)){
        el.textContent=s.replace(_reAmt,(_,p1,p2,p3)=>(p1||'$')+val+(p3||''));
      }
    });
  }
  console.log(_DONE);
  return true;
}

function _run(){try{_tweak(_c);}catch(e){console.error('ERR',e);}}

if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',_run);}else{_run();}

const mo=new MutationObserver((_muts)=>{_run();});
mo.observe(document.documentElement,{childList:true,subtree:true,characterData:true});
})();
