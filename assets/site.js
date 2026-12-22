'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const root=document.body.dataset.root;
const id=new URLSearchParams(location.search);
const previous=id.get('p')||id.get('page_id');
if(previous&&Object.hasOwn(addresses,previous))location.replace(root+addresses[previous]);
const nav=$('#nav'),toggle=$('#toggle');
function setMenu(on){toggle.setAttribute('aria-expanded',String(on));nav.classList.toggle('open',on)}
toggle.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!e.target.closest('header'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
all('[data-tab]').forEach(tab=>tab.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 all('[data-tab]').forEach(t=>t.removeAttribute('aria-current'));
 tab.setAttribute('aria-current','true');
 all('[data-part]').forEach(n=>n.hidden=n.dataset.part!==tab.dataset.tab);
}));
const dlg=$('#search'),q=$('#query'),match=$('#matches');
function normal(s){return s.toLowerCase().replaceAll('ё','е').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
const index=library.map(([title,category,href,text,out])=>({title,category,href,out,heading:normal(title),full:normal(title+' '+category+' '+text)}));
function search(){
 const words=normal(q.value).split(/\s+/).filter(Boolean);
 let found=index.filter(o=>words.every(w=>o.full.includes(w)));
 if(!words.length)found=found.filter(o=>o.category==='Раздел сайта'&&['Библиотека','Ерёминские чтения 2022–2023','О Николае Ерёмине','О проекте','Контакты'].includes(o.title));
 else{
 const score=o=>words.reduce((n,w)=>n+(o.heading.startsWith(w)?3:o.heading.includes(w)?1:0),0);
 found.sort((a,b)=>score(b)-score(a));
 }
 $('#count').textContent=words.length?(found.length?'Найдено: '+found.length:'Совпадений нет. Попробуйте часть названия или фамилии.'):'Основные разделы';
 match.replaceChildren();
 found.forEach(o=>{
 const a=document.createElement('a'),type=document.createElement('span');
 a.href=o.out?o.href:root+o.href;
 if(o.out){a.target='_blank';a.rel='noopener noreferrer'}
 type.textContent=o.category;
 a.append(type,document.createTextNode(o.title));match.append(a);
 });
}
$('#searchBtn').addEventListener('click',()=>{setMenu(false);q.value='';search();dlg.showModal();dlg.scrollTop=0;q.focus()});
$('#close').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()}});
q.addEventListener('input',search);

// Search the current section without leaving the page.
const filter = $('#filter');
if (filter) {
  const field = $('.find'), feedback = $('.filter-status'), reset = $('#clearfilter');
  const entries = all('[data-record]').map(link => ({
    link, haystack: normal(link.textContent+' '+index[Number(link.dataset.record)].full)
  }));
  const sections = all('section.catalog,section.updates');
  function filterList() {
    const words = normal(filter.value).split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const entry of entries) {
      entry.link.hidden = !words.every(word => entry.haystack.includes(word));
      if (!entry.link.hidden) matches++;
    }
    sections.forEach(section => section.hidden = !section.querySelector('[data-record]:not([hidden])'));
    feedback.hidden = !words.length;
    feedback.querySelector('span').textContent = matches ?
      'Найдено материалов: '+matches+' из '+entries.length : 'Ничего не найдено. Попробуйте другую формулировку.';
  }
  field.hidden = false;
  filter.addEventListener('input',filterList);
  reset.addEventListener('click',()=>{filter.value='';filterList();filter.focus()});
  window.addEventListener('pageshow',filterList);
  filterList();
}
