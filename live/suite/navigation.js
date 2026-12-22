/* Unified navigation. H5 V2.3 shares selected local data with V2 admin; legacy lottery remains isolated. */
'use strict';
(() => {
  const routes = window.ZhiboSuiteInfo;
  const root = document.getElementById('root');
  const h5 = document.getElementById('h5-workspace');
  const frame = document.getElementById('suite-admin-frame');
  const status = document.getElementById('suite-status');
  const validAdmin = new Set(routes.pages.map(p => p.id));
  const aliases = {live:'lives',rooms:'roomSettings',hosts:'hosts',gifts:'gifts',banners:'banners',announcements:'announcements',activities:'activities',games:'games',messages:'support',recharge:'rechargeOrders',members:'users',moderation:'reports'};
  let frontRoute = '/front/live', adminRoute = 'overview', adminReady = false, adminLoaded = false;
  let currentMode = 'front';
  const cleanHash = () => {try {return decodeURIComponent(location.hash.slice(1));} catch {return '/front/live';}};
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function go(path) {
    if (cleanHash() !== path) location.hash = path;
    else update();
  }
  function toAdmin(id) {go('/admin-v2/' + (validAdmin.has(id) ? id : 'overview'));}
  function bootAdmin() {
    if (adminLoaded) return;
    adminLoaded = true;
    const embedded = document.getElementById('suite-admin-document');
    if (embedded) frame.srcdoc = JSON.parse(embedded.textContent);
    else frame.src = './admin/index.html';
  }
  function tellAdmin(id) {
    if (adminReady) frame.contentWindow.postMessage({type:'zhibo-suite:navigate-admin',route:id}, '*');
  }
  function update() {
    let route = cleanHash();
    if (!route) {go('/front/live'); return;}
    const old = route.match(/^\/admin\/([^/?#]+)/);
    if (old && aliases[old[1]]) {toAdmin(aliases[old[1]]); return;}
    if (route.startsWith('/admin-v2')) {
      currentMode = 'admin';
      adminRoute = validAdmin.has(route.split('/')[2]) ? route.split('/')[2] : 'overview';
      document.body.dataset.suite = 'admin';
      frame.hidden = false;
      root.hidden = true;h5.hidden=true;window.ZH?.closeSheet();window.ZH?.flushWatch();document.getElementById('h-clip')?.pause();
      document.getElementById('suite-legacy-notice').hidden = true;
      status.textContent = '运营后台 V2.3 · 本地演示';
      bootAdmin(); tellAdmin(adminRoute);
    } else {
      frame.hidden = true; root.hidden = false;h5.hidden=true;
      const legacy = route.startsWith('/admin/');
      currentMode = route.startsWith('/requirements') ? 'docs' : legacy ? 'admin' : 'front';
      if (route.startsWith('/front/')&&!['/front/lottery-room','/front/lottery-chat'].includes(route)) frontRoute = route;
      document.body.dataset.suite = currentMode === 'admin' ? 'legacy' : currentMode;
      document.getElementById('suite-legacy-notice').hidden = !legacy;
      if(legacy)document.querySelector('#suite-legacy-notice span').textContent='这是保留的原版专项配置演示；新运营后台的 48 个操作页面仍在上方入口。';
      status.textContent = legacy ? '原版专项配置 · 独立演示' : currentMode === 'docs' ? 'H5 V2.3 + 新后台 + 原版说明' : 'H5 V2.3 · 共享本地演示';
      if(currentMode==='front'&&window.ZH?.handles(route)){root.hidden=true;h5.hidden=false;window.ZH.mount(route);}
      else {window.ZH?.closeSheet();window.ZH?.flushWatch();document.getElementById('h-clip')?.pause();}
      if(['/front/lottery-room','/front/lottery-chat'].includes(route)){const notice=document.getElementById('suite-legacy-notice');notice.hidden=false;notice.querySelector('span').textContent='原版彩票专项已保留，使用独立模拟额度，不与新版 H5 钱包混用。上方 H5 入口可返回新版。';}
    }
    document.querySelectorAll('[data-suite-tab]').forEach(button => {
      const active = button.dataset.suiteTab === currentMode;
      button.classList.toggle('is-active',active);
      button.setAttribute('aria-selected',String(active));
      button.tabIndex = active ? 0 : -1;
    });
    document.title = 'zhibo · ' + ({front:'H5 用户端',admin:'运营后台',docs:'产品说明'}[currentMode]);
    if (currentMode === 'docs') requestAnimationFrame(()=>{enhanceDocs();window.ZH?.enhanceDocs?.();});
  }
  document.querySelectorAll('[data-suite-tab]').forEach(button => {
    button.addEventListener('click', () => {
      if (button.dataset.suiteTab === 'front') go(frontRoute);
      else if (button.dataset.suiteTab === 'admin') toAdmin(adminRoute);
      else go('/requirements');
    });
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      const buttons = [...document.querySelectorAll('[data-suite-tab]')];
      const i = buttons.indexOf(button);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (i + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
      event.preventDefault(); buttons[next].focus(); buttons[next].click();
    });
  });
  document.getElementById('suite-logo').onclick = () => go('/front/live');
  document.getElementById('suite-back-admin').onclick = () => toAdmin('overview');
  window.addEventListener('hashchange', update);
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || !event.data || typeof event.data !== 'object') return;
    const message = event.data;
    if (message.type === 'zhibo-suite:admin-ready') {adminReady = true; window.ZH?.store.broadcast();tellAdmin(adminRoute);}
    if (message.type === 'zhibo-suite:admin-route' && validAdmin.has(message.route)) {
      adminRoute = message.route;
      if (currentMode === 'admin' && root.hidden && cleanHash() !== '/admin-v2/' + adminRoute) go('/admin-v2/' + adminRoute);
    }
    if (message.type === 'zhibo-suite:open-front') go(frontRoute);
    if (message.type === 'zhibo-suite:open-docs') go('/requirements');
    if (message.type === 'zhibo-suite:context-docs') {
      go('/requirements');
      requestAnimationFrame(() => {
        const details = document.querySelector('#suite-v2-docs details');
        if (details) details.open = true;
        document.getElementById('suite-spec-' + message.route)?.scrollIntoView({block:'start'});
      });
    }
  });
  function download(name, text) {
    const blob = new Blob([text], {type:'text/markdown;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href=url; link.download=name;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  function enhanceDocs() {
    const host = document.querySelector('.docs-page');
    if (!host || document.getElementById('suite-v2-docs')) return;
    const block = document.createElement('section'); block.id='suite-v2-docs'; block.className='suite-docs-addition';
    block.innerHTML = `<div class="suite-doc-head"><div><span class="suite-doc-label">本次补充 / 保留原版</span><h2>H5 用户端、运营后台与产品说明，完整保留</h2><p>下方原版 ${routes.originalCount} 个模块的页面、完整需求弹窗和文档下载均保留；这里汇总运营后台 V2.3 的 ${routes.pages.length} 个操作页面。</p></div><button class="primary" id="suite-download-docs">下载整合产品说明</button></div><div class="suite-scope-note">数据边界：H5 V2.3 已接入同一浏览器内的房间、主播、礼物、订单、钱包、举报、工单与认证等演示数据。原版彩票专项仍使用独立模拟账本。原版文档保留作历史参考；冲突处以 V2.3 补充说明为准。未接入真实服务。</div><details><summary>查看新增 ${routes.pages.length} 页后台操作说明<span>字段 · 操作 · 页面入口</span></summary><label class="suite-doc-search">查找后台模块<input type="search" id="suite-doc-query" placeholder="搜索模块、字段或操作，例如：主播认证、礼物" aria-label="搜索新增后台说明"></label><div class="suite-doc-grid">${routes.pages.map(p => `<article class="suite-doc-card" id="suite-spec-${p.id}" data-doc-search="${esc([p.title,p.group,p.description,...p.fields.map(f=>f.label),...p.actionLabels].join(' '))}"><div class="suite-doc-card-head"><span>${esc(p.group)}</span><b>${esc(p.title)}</b></div><p>${esc(p.description)}</p><div class="suite-doc-meta"><strong>配置/查看字段</strong><p>${esc(p.fields.length ? p.fields.map(f=>f.label).join('、') : p.displayFields.join('、'))}</p><strong>可执行操作</strong><p>${esc(p.actionLabels.join('、'))}</p></div><button data-suite-open-admin="${p.id}">打开${esc(p.title)} →</button></article>`).join('')}</div><p id="suite-doc-empty" hidden>没有匹配的模块，请更换关键词。</p></details>`;
    const evidence = host.querySelector('.docs-evidence');
    if (evidence) evidence.insertAdjacentElement('afterend',block); else host.appendChild(block);
    document.getElementById('suite-download-docs').onclick=()=>window.ZH.downloadFullSpec();
    block.querySelectorAll('[data-suite-open-admin]').forEach(button=>button.onclick=()=>toAdmin(button.dataset.suiteOpenAdmin));
    document.getElementById('suite-doc-query').addEventListener('input',event=>{
      const query=event.target.value.trim().toLowerCase(); let count=0;
      block.querySelectorAll('[data-doc-search]').forEach(card=>{card.hidden=!card.dataset.docSearch.toLowerCase().includes(query);if(!card.hidden)count++;});
      document.getElementById('suite-doc-empty').hidden=count>0;
    });
  }
  const observer=new MutationObserver(() => {if(currentMode==='docs'){enhanceDocs();window.ZH?.enhanceDocs?.();}});
  observer.observe(root,{childList:true,subtree:true});
  const query = new URLSearchParams(location.search);
  if (query.get('view') === 'admin' && !location.hash) toAdmin('overview');
  else if (query.get('view') === 'docs' && !location.hash) go('/requirements');
  else update();
})();
