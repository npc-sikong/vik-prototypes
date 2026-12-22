/* Preserve standalone links and route them inside the full prototype when embedded. */
'use strict';
(() => {
  const embedded=window.parent!==window;
  const send = (type, extra={}) => {if(embedded)window.parent.postMessage({type,...extra},'*');};
  window.addEventListener('message', event => {
    if(event.source!==window.parent || event.data?.type!=='zhibo-suite:navigate-admin')return;
    const route=event.data.route;
    if(typeof route==='string' && /^[A-Za-z][A-Za-z0-9]*$/.test(route) && location.hash.slice(1)!==route) location.hash=route;
  });
  window.addEventListener('hashchange',()=>send('zhibo-suite:admin-route',{route:location.hash.slice(1)||'overview'}));
  document.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!embedded || !link)return;
    const href=link.getAttribute('href')||'';
    if(href.includes('index.html#/front/')){event.preventDefault();send('zhibo-suite:open-front');}
    else if(href.includes('index.html#/requirements')){event.preventDefault();send('zhibo-suite:open-docs');}
    else if(link.dataset.suitePageDoc!==undefined){event.preventDefault();send('zhibo-suite:context-docs',{route:location.hash.slice(1)||'overview'});}
  },true);
  send('zhibo-suite:admin-ready');
})();
