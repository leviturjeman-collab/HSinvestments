(() => {
const ns='http://www.w3.org/2000/svg';
const paths={'↗':'M5 19 19 5M5 5h14v14','→':'M4 12h16M13 5l7 7-7 7','←':'M20 12H4m7-7-7 7 7 7','↓':'M12 4v16m-7-7 7 7 7-7','↑':'M12 20V4m-7 7 7-7 7 7','×':'m6 6 12 12M6 18 18 6','✕':'m6 6 12 12M6 18 18 6'};
function decorate(root){
const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let node;
while(node=walker.nextNode()){if(!node.parentElement?.closest('script,style,svg,textarea,input,pre,select')&&/[↗→←↓↑×✕]/u.test(node.nodeValue))nodes.push(node)}
for(const node of nodes){const fragment=document.createDocumentFragment();for(const part of node.nodeValue.split(/([↗→←↓↑×✕][\uFE0E\uFE0F]?)/u)){const path=paths[part[0]];if(path){const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','ui-arrow');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');const p=document.createElementNS(ns,'path');p.setAttribute('d',path);svg.append(p);fragment.append(svg)}else fragment.append(document.createTextNode(part))}node.replaceWith(fragment)}
}
decorate(document.body);
new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1&&!node.closest('svg'))decorate(node)}).observe(document.body,{childList:true,subtree:true});
document.querySelectorAll('.brand-mark').forEach(mark=>{mark.innerHTML='<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M9 6v48M9 30h32M41 6v30M60 34c0-17-29-17-29-2 0 13 29 10 29 25 0 17-29 17-29 0"/></svg>'});
const nav=document.querySelector('header nav'),toggle=document.querySelector('.menu-toggle');
if(nav&&toggle){nav.id='primary-menu';toggle.setAttribute('aria-controls',nav.id);toggle.setAttribute('aria-expanded',String(nav.classList.contains('open')));document.addEventListener('click',e=>{if(!e.target.closest('header')){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}})}
})();
