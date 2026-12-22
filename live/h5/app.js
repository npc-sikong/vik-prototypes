/* Mounts the H5 surface inside the existing H5 / admin / product-document suite. */
'use strict';
(() => {
  const Z=window.ZH,S=Z.store,e=Z.esc,b=Z.button,g=Z.goto,i=Z.icon;
  Z.view={channel:'推荐',category:'全部',query:'',network:'online'};Z.stack=[];Z.page='live';Z.param='';Z.lastRoute='';
  let watchCarry=0,watchUid='',watchDay='',watchTicks=0,lastTick=Date.now();
  const previews={};
  const navs=[['live','直播','live'],['game','游戏','game'],['messages','消息','message'],['recharge','充值','wallet'],['me','我的','user']];
  const journeys=[['live','直播发现'],['search','搜索主播'],['room/L1001','视频直播间'],['paid/L1001','付费直播间'],['profile/H1001','主播主页'],['shorts','主播作品'],['ranking','人气与贡献榜'],['chatrooms','聊天室'],['game','游戏与扩展'],['activity','活动与任务'],['messages','消息中心'],['recharge','充值演示'],['wallet','钱包与收支'],['orders','订单记录'],['me','个人中心'],['creator','主播中心'],['level','用户等级与权限'],['hostLevel/H1001','主播等级与成长'],['linkpk/L1001','主播连线与PK'],['service','帮助与反馈'],['lottery-room','原版彩票专项']];
  Z.handles=route=>route.startsWith('/front/')&&Object.hasOwn(Z.views,route.split('/')[2]);
  Z.go=route=>{if(!route)route='/front/live';Z.closeSheet();if(location.hash.slice(1)===route)Z.mount(route);else location.hash=route;};
  Z.back=()=>{const previous=Z.stack.pop()||'/front/live';Z.backNavigation=true;Z.go(previous);};
  Object.assign(Z.act,{
    admin:()=>{Z.closeSheet();Z.go('/admin-v2/'+(Z.meta[Z.page]?.[2]||'overview'));},
    pageSpec:()=>{const m=Z.meta[Z.page]||Z.meta.live;Z.sheet(m[0]+' · 交互说明',`<div class="h-article"><h3>本页操作</h3><p>${e(m[1])}</p><h3>数据与边界</h3><p>使用同一浏览器的本地演示数据。已执行本地等级权限校验和页面开启时的到期处理；真实媒体、消息、支付、服务端鉴权和离线定时任务均未接入。原版彩票专项仍独立。</p><h3>关联后台</h3><p>${e(m[2])}。对已接入字段的保存、上下架与审核，会影响新 H5 页面。</p></div>${b('打开对应后台','admin',{},'h-primary h-full')}${g('查看完整产品说明','/requirements','h-secondary h-full')}`);}
  });
  function skeleton(){const work=document.getElementById('h5-workspace');work.innerHTML=`<main class="h5-stage"><section class="h5-overview"><div><span class="h-eyebrow">USER EXPERIENCE / H5 · V2.3</span><h1 id="h5-title"></h1><p id="h5-description"></p></div><div class="h5-overview-actions">${b(i('file',15)+' 交互说明','pageSpec')}${b('对应运营后台 '+i('arrow',14),'admin')}</div></section><div class="h5-grid"><aside class="h5-journeys"><span>用户体验路径</span>${journeys.map(([p,t],k)=>g(`<small>${String(k+1).padStart(2,'0')}</small>${t}`,'/front/'+p,p.startsWith(Z.page)?'active':'')).join('')}<div class="h5-journey-note">沿用粉色 H5 视觉。<br>所有扣费都明确标记为演示。<br>原版彩票专项与独立账本仍保留。<br><br>默认账号：demo_visitor<br>演示密码：Demo123456</div></aside><div class="h5-device"><div class="h5-device-caption"><span>H5 交互原型 · 本地可操作</span><span>390 × 自适应</span></div><div class="h-phone" id="h5-phone"><div class="h-status"><b>9:41</b><small>原型演示 · 非真实直播</small><span>▴ ▰ ▮</span></div><div class="h-body"><div id="h5-screen" class="h-screen"></div><nav id="h5-bottom" class="h-bottom" aria-label="用户端主导航"></nav></div><div class="h-home-bar"><i></i></div><div id="h5-overlay" hidden></div><div id="h5-toast" class="h-toast" role="status" aria-live="polite"></div></div></div><aside class="h5-inspector" id="h5-inspector"></aside></div></main>`;}
  Z.render=(preserve=false)=>{
    if(!document.getElementById('h5-screen'))skeleton();
    const m=Z.meta[Z.page]||Z.meta.live,screen=document.getElementById('h5-screen'),oldScroll=screen.scrollTop;
    const focus=document.activeElement,focusName=screen.contains(focus)?focus?.name:null,focusValue=focus?.value,focusPos=focus?.selectionStart;
    const media=screen.querySelector('video'),mediaState=media?{time:media.currentTime,paused:media.paused}:null;
    if(media)media.pause();
    document.getElementById('h5-title').textContent=m[0];document.getElementById('h5-description').textContent=m[1];
    document.querySelectorAll('.h5-journeys [data-hargs]').forEach(btn=>{const r=JSON.parse(btn.dataset.hargs).route;btn.classList.toggle('active',r.split('/')[2]===Z.page);});
    if(S.config('general').maintenance&&!['service','settings'].includes(Z.page))screen.innerHTML=Z.header('系统维护')+Z.empty('系统维护中',S.config('general').notice,'帮助与反馈','/front/service');
    else screen.innerHTML=(Z.views[Z.page]||Z.views.live)();
    const bottom=document.getElementById('h5-bottom');bottom.hidden=['room','paid','voice','shorts','conversation','linkpk'].includes(Z.page);
    let main=['live','search','profile','ranking','shorts','chatrooms','activity'].includes(Z.page)?'live':['messages','conversation','service'].includes(Z.page)?'messages':Z.page==='game'?'game':Z.page==='recharge'?'recharge':'me';
    bottom.innerHTML=navs.map(([route,title,ic])=>g(`${i(ic,23)}<span>${title}</span>${route==='messages'&&Z.unread()?'<b class="h-badge">'+Math.min(99,Z.unread())+'</b>':''}`,'/front/'+route,route===main?'active':'')).join('');
    const u=S.user();document.getElementById('h5-inspector').innerHTML=`<small>H5 ⇄ OPERATIONS</small><h2>共享本地演示数据</h2><p>${e(m[1])}</p><div class="h-state-list"><div><span>当前用户</span><b>${e(u?.name||'游客')}</b></div><div><span>演示币 / 钻石</span><b>${u?S.user().coins+' / '+S.user().diamonds:'—'}</b></div><div><span>我的订单</span><b>${u?.orders.length||0} 条</b></div><div><span>消息未读</span><b>${Z.unread()} 条</b></div></div>${b('打开对应后台 →','admin')}<div class="h-inspector-note"><strong>本次已接入</strong>房间、主播、等级权限、成长流水、连线PK、礼物订单、钱包、客服和认证审核。<br><br><strong>仍是演示</strong>静态直播画面、本地作品样片、沙箱充值、语音麦位；没有真实媒体流、支付、私信或身份认证。${S.warning?'<br><br>'+e(S.warning):''}</div>`;
    if(preserve){screen.scrollTop=oldScroll;if(focusName){const input=[...screen.querySelectorAll('[name]')].find(x=>x.name===focusName);if(input){input.value=focusValue;input.focus();try{input.setSelectionRange(focusPos,focusPos);}catch{}}}}
    if(mediaState&&preserve){const v=screen.querySelector('video');if(v){v.addEventListener('loadedmetadata',()=>{v.currentTime=Math.min(mediaState.time,v.duration||mediaState.time);if(!mediaState.paused)v.play().catch(()=>{});},{once:true});}}
    if(['room','paid'].includes(Z.page)){const chat=screen.querySelector('#h-room-chat');if(chat)chat.scrollTop=chat.scrollHeight;}
    if(Z.page==='conversation'){const bubbles=screen.querySelector('.h-bubbles');if(bubbles)bubbles.scrollTop=bubbles.scrollHeight;}
    Z.updatePaidUI?.();
  };
  Z.flushWatch=()=>{
    if(!watchCarry)return;const count=watchCarry,uid=watchUid,date=watchDay;watchCarry=0;
    try{S.commit('累计可见观看时长',d=>{const u=d.h5.users[uid];if(!u)return;const before=u.watch[date]||0;u.watch[date]=before+count;const minutes=Math.floor((before+count)/60)-Math.floor(before/60);if(minutes>0)window.Engagement.addGrowth(d,'user',uid,'有效观看',minutes*d.settings.growthRules.userWatch,'watch:'+date+':'+Math.floor((before+count)/60),'前台可见观看',d.settings.growthRules.userWatchCap);},true);}catch(err){Z.toast(err.message,true);}
  };
  Z.mount=route=>{
    const changed=route!==Z.lastRoute;
    if(changed){Z.flushWatch();if(Z.lastRoute&&!Z.backNavigation)Z.stack.push(Z.lastRoute);Z.backNavigation=false;Z.closeSheet();Z.view.network='online';Z.view.onMic=false;Z.view.micPending=false;const oldVideo=document.getElementById('h-clip');oldVideo?.pause();}
    const parts=route.split('/');Z.page=parts[2]||'live';try{Z.param=decodeURIComponent(parts[3]||'');}catch{Z.param='';}
    Z.lastRoute=route;document.getElementById('h5-workspace').hidden=false;
    if(changed&&['room','paid'].includes(Z.page)){const r=Z.room(Z.param||'L1001');if(r&&S.user())S.visit(r.id);}
    if(Z.page==='conversation'&&S.user()){
      const key=Z.param||'system',list=S.user().messages[key]||[];
      if(list.some(m=>m.from!=='me'&&!m.read))S.commit('阅读会话',d=>{(S.user(d).messages[key]||[]).forEach(m=>m.read=true);},true);
    }
    Z.render(!changed);lastTick=Date.now();
  };
  Z.updatePaidUI=()=>{
    if(Z.page!=='paid')return;const r=Z.room(Z.param||'L1001'),u=S.user(),c=S.config('monetization');if(!r)return;
    const key=(u?.id||'guest')+':'+r.id;if(previews[key]===undefined)previews[key]=u?.previewUsed[r.id]||0;
    const seconds=Math.max(0,Math.ceil(((u?.paidUntil[r.id]||0)-Date.now())/1000)),trial=Math.max(0,c.preview-previews[key]);
    const gate=document.getElementById('h-paid-gate'),label=document.getElementById('h-paid-time');
    if(label)label.textContent=!c.paid?'付费入口已关闭':seconds>0?'已购时段剩余 '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'试看剩余 '+trial+' 秒';
    if(gate)gate.hidden=c.paid&&(seconds>0||trial>0);
  };
  Z.tick=()=>{
    const now=Date.now(),elapsed=Math.max(0,Math.min(1,Math.floor((now-lastTick)/1000)));lastTick=now;
    const work=document.getElementById('h5-workspace');if(!work||work.hidden||document.hidden||document.body.dataset.suite!=='front')return;
    const viewing=['room','paid'].includes(Z.page),r=viewing?Z.room(Z.param||'L1001'):null,u=S.user();
    if(!viewing||!r||r.status!=='直播中'||Z.view.network==='offline'||S.config('general').maintenance)return;
    let allowed=true;
    if(Z.page==='paid'){
      const key=(u?.id||'guest')+':'+r.id;if(previews[key]===undefined)previews[key]=u?.previewUsed[r.id]||0;
      if((u?.paidUntil[r.id]||0)<=now){if(previews[key]<S.config('monetization').preview){previews[key]+=elapsed;if(u&&elapsed)try{S.commit('记录试看秒数',d=>{const current=d.h5.users[u.id];if(current)current.previewUsed[r.id]=previews[key];},true);}catch(err){Z.toast(err.message,true);}}else allowed=false;}
      if(!S.config('monetization').paid)allowed=false;Z.updatePaidUI();
    }
    if(u&&allowed&&elapsed){if(watchUid&&watchUid!==u.id)Z.flushWatch();watchUid=u.id;watchDay=S.day();watchCarry+=elapsed;watchTicks++;if(watchTicks%15===0)Z.flushWatch();}
  };
  setInterval(Z.tick,1000);
  window.addEventListener('zhibo:state',event=>{if(event.detail?.quiet)return;const work=document.getElementById('h5-workspace');if(work&&!work.hidden)Z.render(true);});
  window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#/front/')){Z.flushWatch();document.getElementById('h-clip')?.pause();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){Z.flushWatch();document.getElementById('h-clip')?.pause();}lastTick=Date.now();});
  window.addEventListener('beforeunload',Z.flushWatch);
})();
