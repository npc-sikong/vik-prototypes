/* V2.3 H5 views: growth, executable permissions, audience link and explicit two-host PK sandbox. */
'use strict';
(() => {
  const Z=window.ZH,S=Z.store,E=window.Engagement,e=Z.esc,b=Z.button,g=Z.goto,i=Z.icon,n=Z.num;
  const rowName=id=>S.rows('lives').find(x=>x.id===id)?.host||id;
  const minute=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const remaining=t=>Math.max(0,Math.ceil((t-Date.now())/1000));
  const cfg=()=>S.config('growthRules');
  Object.assign(Z.meta,{
    level:['用户等级与权限','独立的成长等级：阈值、进度、等级对比、权限限额、成长流水；权限在提交操作时再次校验。','levels'],
    hostLevel:['主播等级与成长','主播成长及麦位、连线、PK 权限；礼物与有效开播成长独立记账，不随等级修改分成。','hostLevels'],
    linkpk:['主播连线与 PK','双主播邀请、同意或拒绝、准备、PK 计分、结束和断线恢复；显式区分观众与演示主播操作。','pkRules'],
    pkHistory:['PK 历史与结果','查询本地对局结果、版本快照及礼物贡献明细，终态结果不可手动更改。','pkMatches']
  });
  const rights=[['chatEnabled','公屏发言'],['giftEnabled','赠送礼物'],['pkSupport','PK 礼物支持'],['dmEnabled','主播私聊'],['audioMic','语音连麦'],['videoMic','视频连麦'],['badgeVisible','等级徽章'],['entryEffect','进场提示']];
  function levelHero(kind,id){
    const cur=E.level(S.db,kind,id),growth=E.points(S.db,kind,id),next=E.rows(S.db,kind).find(x=>x.threshold>growth);
    const progress=next?Math.min(100,Math.floor((growth-cur.threshold)/(next.threshold-cur.threshold)*100)):100;
    return `<div class="gx-hero ${kind==='host'?'host':''}"><div class="gx-eyebrow">${kind==='host'?'CREATOR GROWTH':'MY GROWTH'} · 非付费 VIP</div><span class="gx-emblem">${e(cur.badgeIcon)}</span><h2>${e(cur.name)}</h2><p><b>${n(growth)}</b> 累计成长值</p><div class="gx-progress"><span style="width:${progress}%"></span></div><div class="gx-progress-label"><span>${next?'距 '+e(next.name)+' 还差 '+n(next.threshold-growth):'已达到当前最高等级'}</span><span>${progress}%</span></div></div>`;
  }
  function userLevel(){
    const u=S.user();if(!u)return Z.header('用户等级与权限')+Z.empty('登录后查看成长','等级不收费；请使用本机演示账号。','登录','/front/me');
    const levels=E.rows(S.db,'user'),cur=E.level(S.db,'user',u.id),selected=levels.find(x=>x.id===Z.view.levelPreview)||cur;
    return Z.header('用户等级与权限',b(i('file',18),'growthLog',{kind:'user',id:u.id},'h-icon-btn'))+levelHero('user',u.id)+`<div class="h-pad gx-content"><div class="gx-section"><h3>我的权限</h3><small>安全限制始终优先</small></div><div class="gx-policy-note">当前有效等级：${e(cur.name)}。发言间隔实际为 ${Math.max(cur.chatInterval,S.config('roomSettings').interval)} 秒，最多 ${Math.min(cur.chatLength,S.config('roomSettings').length)} 字；禁言、封禁及房间关闭优先拦截。</div><div class="gx-pills">${levels.map(l=>b(e(l.badgeIcon)+' '+e(l.name),'levelPreview',{id:l.id},l.id===selected.id?'active':'')).join('')}</div><div class="gx-level-detail"><div class="gx-section"><h3>${e(selected.name)}</h3><span class="gx-pill ${u.growth>=selected.threshold?'good':''}">${u.growth>=selected.threshold?'已达门槛':'未达门槛'}</span></div><p>${e(selected.benefits)}</p><div class="gx-rights">${rights.map(([k,t])=>`<div class="${selected[k]?'on':'off'}"><span>${selected[k]?'✓':'—'}</span><b>${t}</b><small>${selected[k]?'按配置开放':'本级未开放'}</small></div>`).join('')}</div><dl class="gx-limits"><div><dt>单笔礼物上限</dt><dd>${n(selected.giftMax)} 钻石</dd></div><div><dt>私聊消息 / 天</dt><dd>${selected.dmEnabled?selected.dmDaily:0} 条</dd></div><div><dt>最多关注主播</dt><dd>${selected.followMax} 位</dd></div><div><dt>等级发言间隔 / 字数</dt><dd>${selected.chatInterval} 秒 / ${selected.chatLength} 字</dd></div></dl><p class="gx-footnote">只读取所选等级本身的权限，不累计叠加。主播私聊仍需单独解锁；客服与申诉不会因等级低而关闭。</p></div><div class="gx-section"><h3>如何获得成长</h3>${b('查看明细 →','growthLog',{kind:'user',id:u.id},'h-link')}</div><div class="gx-sources"><div><span>📅</span><b>每日签到</b><small>+${cfg().userSign} / 天</small></div><div><span>🎁</span><b>实际送礼</b><small>每钻 +${cfg().userGift}</small></div><div><span>📺</span><b>有效观看</b><small>每分钟 +${cfg().userWatch}，每日最多 ${cfg().userWatchCap}</small></div><div><span>💗</span><b>首次关注</b><small>每位 +${cfg().userFollow}，重复关注不再加</small></div></div>${g('去签到 / 做任务','/front/activity','h-primary h-full')}${g('去直播间体验权限','/front/room/L1001','h-secondary h-full')}${Z.note('配置为原型默认，可在后台调整。充值、兑换及赠送的开场额度不增加成长。')}</div>`;
  }
  function hostLevel(){
    const own=S.rows('hosts').find(x=>x.userId===S.user()?.id),h=Z.host(Z.param)||own||Z.host('H1001');
    if(!h)return Z.header('主播等级')+Z.empty('暂无主播档案','先完成主播申请。','主播中心','/front/creator');
    const l=E.level(S.db,'host',h.id),levels=E.rows(S.db,'host');
    return Z.header('主播等级与成长')+`<div class="gx-viewing">${e(h.name)} · ${own?.id===h.id?'我的主播档案':'样例主播 / 只读预览'}</div>`+levelHero('host',h.id)+`<div class="h-pad gx-content"><div class="gx-section"><h3>当前主播权限</h3>${b('成长流水','growthLog',{kind:'host',id:h.id},'h-link')}</div><div class="gx-rights">${[['canLive','开播'],['hostLink','主播连线'],['canPK','连线PK'],['videoLink','视频连线']].map(([k,t])=>`<div class="${l[k]?'on':'off'}"><span>${l[k]?'✓':'—'}</span><b>${t}</b><small>${l[k]?'按配置开放':'升级后开放'}</small></div>`).join('')}</div><div class="gx-policy-note">观众麦位有效上限 ${Math.min(l.seats,S.config('roomSettings').seats)} 个（主播等级 ${l.seats}，平台 ${S.config('roomSettings').seats}，取较小值）。认证、封禁和总开关仍优先。</div><div class="gx-section"><h3>主播成长来源</h3></div><div class="gx-sources"><div><span>🎁</span><b>成功收礼</b><small>每钻 +${cfg().hostGift}</small></div><div><span>🎥</span><b>有效开播</b><small>每分钟 +${cfg().hostMinute}，每日最多 ${cfg().hostMinuteCap}</small></div><div><span>💗</span><b>新关注者</b><small>首次关注 +${cfg().hostFollower}</small></div></div><div class="gx-section"><h3>等级路线</h3></div>${levels.map(x=>`<article class="gx-host-tier ${x.id===l.id?'active':''}"><span>${e(x.badgeIcon)}</span><div><h3>${e(x.name)} · ${n(x.threshold)} 成长</h3><p>${e(x.benefits)}</p></div>${x.id===l.id?'<small>当前</small>':''}</article>`).join('')}${g('体验主播连线与 PK','/front/linkpk/'+(S.rows('lives').find(r=>r.hostId===h.id)?.id||'L1001'),'h-primary h-full')}${g('返回主播中心','/front/creator','h-secondary h-full')}${Z.note('主播等级不自动改变收入分成、结算方式或用户等级。有效开播时长只累计本人演示房间前台可见的时间；不把原型历史分钟补成成长。')}</div>`;
  }
  function roomId(){return Z.param&&Z.room(Z.param)?Z.param:'L1001';}
  function hostRole(){return Z.view.pkRole==='host';}
  function actorRoom(d,id){
    const u=S.user(d,true),r=E.room(d,id),h=d.tables.hosts.find(h=>h.id===r.hostId);
    if(!hostRole())throw Error('先切换至明确标记的主播操作视角。');
    if(h.source==='h5'&&h.userId!==u.id)throw Error('该主播账号不是当前用户，不能代为操作。');
    return r;
  }
  function mediaPair(left,right,mode,linkStatus){
    return `<div class="gx-media-pair">${[left,right].map((id,k)=>`<div class="gx-feed side-${k}">${id?`<img src="${Z.image}" alt="${e(rowName(id))}的静态演示素材"><div class="gx-feed-shade"></div><span class="gx-feed-tag">${e(mode||'视频')} · 示意画面</span><div class="gx-feed-bottom"><b>${e(rowName(id))}</b><small>${e(id)}</small></div>`:'<span class="gx-feed-empty">＋<small>等待对方主播</small></span>'}</div>`).join('')}<span class="gx-vs">${linkStatus==='已连线'?'VS':'◉'}</span></div>`;
  }
  function matchBlock(p,l){
    if(!p)return `<div class="gx-match-empty"><span>⚔</span><h3>已连线，一起开启 PK</h3><p>双方主播同意后开始。只统计正式计分阶段成功的礼物订单。</p>${hostRole()?b('邀请对方 PK','invitePK',{id:l.id},'h-primary h-full'):Z.note('等待主播邀请 PK；或切换演示主播视角体验流程。')}</div>`;
    const stage=p.status,t=p.status==='待回应'?p.expiresAt:stage==='准备中'?p.startsAt:p.endsAt,total=p.scoreA+p.scoreB,ratio=total?p.scoreA/total*100:50;
    let controls='';
    if(stage==='待回应'&&hostRole())controls=b('模拟对方接受 PK','pkRespond',{id:p.id,action:'accept'},'h-primary h-full')+`<div class="gx-button-row">${b('对方拒绝','pkReason',{id:p.id,action:'reject'},'h-secondary')}${b('取消邀请','pkRespond',{id:p.id,action:'cancel'},'h-secondary')}</div>`;
    if(stage==='准备中'&&hostRole())controls=b('演示：跳过准备倒计时','skipPK',{id:p.id},'h-secondary h-full');
    if(stage==='进行中')controls=`<div class="gx-support-row">${b('🎁 支持 '+e(rowName(p.left)),'pkGifts',{id:p.id,side:'A'},'gx-support a',l.status!=='已连线')}${b('🎁 支持 '+e(rowName(p.right)),'pkGifts',{id:p.id,side:'B'},'gx-support b',l.status!=='已连线')}</div>${hostRole()?b('演示：模拟倒计时到期','simulatePKEnd',{id:p.id},'h-link h-full'):''}`;
    if(!E.activePK.includes(stage))controls=`<div class="gx-result ${stage==='已作废'?'void':''}"><b>${e(p.winner)}</b><p>${stage==='已结束'?'按本场成功礼物积分决定结果，无罚款、惩罚或现金奖励。':e(p.reason||p.summary||stage)}</p></div>${hostRole()&&l.status==='已连线'?b('再次邀请 PK','invitePK',{id:l.id},'h-primary h-full'):''}`;
    return `<div class="gx-match"><div class="gx-section"><h3>${e(stage==='进行中'?'PK 进行中':stage)}</h3><span class="gx-clock" data-pk-clock="${t||0}" data-pk-status="${e(stage)}">${E.activePK.includes(stage)?minute(remaining(t||Date.now())):'已结束'}</span></div><div class="gx-score"><strong>${n(p.scoreA)}</strong><span>礼物积分</span><strong>${n(p.scoreB)}</strong></div><div class="gx-scorebar"><i style="width:${ratio}%"></i></div><div class="gx-score-labels"><span>${e(rowName(p.left))}</span><span>${e(rowName(p.right))}</span></div><p class="gx-footnote">规则 V${p.ruleVersion} · ${p.rules.duration} 秒 · 每演示钻石 ${p.rules.scorePerDiamond} 分 · ${e(p.rules.giftScope)}<br>准备阶段不计分，确认过期不扣费。</p>${controls}${b('查看本场贡献与规则','pkDetail',{id:p.id},'h-link h-full')}</div>`;
  }
  function linkPK(){
    const id=roomId(),r=Z.room(id),l=E.currentLink(S.db,id),past=S.rows('links').find(x=>x.kind==='主播连线'&&[x.left,x.right].includes(id));
    const match=l&&(E.currentPK(S.db,id)||S.rows('pkMatches').find(p=>p.linkId===l.id));
    const display=l||null;
    let body='';
    if(!l)body=`<div class="gx-match-empty"><span>🎙</span><h3>${past?'上一场连线已结束':'还没有建立主播连线'}</h3><p>${past?e(past.summary):'先邀请另一位在线主播，同意后才能进入 PK。'}</p>${hostRole()?b('发起主播连线','hostInvite',{room:id},'h-primary h-full'):b('切换演示主播视角','pkRole',{value:'host'},'h-primary h-full')}</div>`;
    else if(l.status==='待回应')body=`<div class="gx-match-empty"><span>📨</span><h3>等待 ${e(rowName(l.right))} 应答</h3><p>剩余 <b data-link-clock="${l.expiresAt}">${remaining(l.expiresAt)}</b> 秒 · 邀请不会自动同意</p>${hostRole()?b('模拟对方同意连线','linkRespond',{id:l.id,action:'accept'},'h-primary h-full')+`<div class="gx-button-row">${b('对方拒绝','linkReason',{id:l.id,action:'reject'},'h-secondary')}${b('取消邀请','linkRespond',{id:l.id,action:'cancel'},'h-secondary')}</div>`:Z.note('应答需由主播操作；这里仅提供本机演示。')}</div>`;
    else body=(l.status==='重连中'?`<div class="gx-reconnect">连接中断 · <b data-link-clock="${l.reconnectUntil}">${remaining(l.reconnectUntil)}</b> 秒内可恢复。PK 倒计时不暂停，计分送礼暂不可用。${hostRole()?b('模拟恢复连接','linkRecover',{id:l.id},'h-secondary h-full'):''}</div>`:'')+matchBlock(match,l)+`<div class="gx-link-controls">${hostRole()?`${b(l.mutedA?'取消左方静音':'左方静音','linkMute',{id:l.id,side:'A'},'h-secondary')}${b(l.mutedB?'取消右方静音':'右方静音','linkMute',{id:l.id,side:'B'},'h-secondary')}${b('模拟断线','linkOffline',{id:l.id},'h-secondary',l.status!=='已连线')}${b('结束连线','endHostLink',{id:l.id},'h-danger')}`:Z.note('当前为观众视角；主播操作不会授予观众实际后台权限。')}</div>`;
    return Z.header('主播连线 · PK',g(i('clock',18),'/front/pkHistory','h-icon-btn'))+`<section class="gx-pk"><div class="gx-view-switch"><span>本机沙盘 · 无真实音视频</span><div>${b('观众','pkRole',{value:'viewer'},!hostRole()?'active':'')}${b('主播（模拟）','pkRole',{value:'host'},hostRole()?'active':'')}</div></div>${mediaPair(display?.left||id,display?.right,display?.mode,display?.status)}<div class="gx-pk-body">${!E.alive(S.db,id)?'<div class="gx-reconnect">当前主播已下播或受限；不能发起连线或 PK。</div>':''}${body}<div class="gx-policy-note">媒体画面仅为示意图；“模拟对方同意”由本机操作者显式点击。正式系统必须由真实对方应答，不能自动代同意。</div>${g('查看主播等级权限','/front/hostLevel/'+r.hostId,'h-secondary h-full')}${g('回到普通直播间','/front/room/'+id,'h-link h-full')}</div></section>`;
  }
  function pkHistory(){
    return Z.header('PK 记录与结果')+`<div class="h-pad gx-content"><div class="gx-policy-note">本机演示对局，包含已结束与异常状态。不存在真实全网战绩。</div>${S.rows('pkMatches').map(p=>b(`<div class="gx-section"><b>${e(rowName(p.left))} vs ${e(rowName(p.right))}</b>${Z.tag(p.status)}</div><div class="gx-history-score">${n(p.scoreA)} <small>:</small> ${n(p.scoreB)} <span>${e(p.winner)}</span></div><small>${Z.time(p.created)} · 规则 V${p.ruleVersion}</small>`,'pkDetail',{id:p.id},'gx-history-card')).join('')||Z.empty('暂无 PK 记录','完成连线并发起一次 PK 后，可在这里查看。','体验连线 PK','/front/linkpk/L1001')}</div>`;
  }
  Object.assign(Z.views,{level:userLevel,hostLevel,linkpk:linkPK,pkHistory});
  // Enrich existing pages instead of replacing their legacy content.
  const creator=Z.views.creator;
  Z.views.creator=()=>{let html=creator();const own=S.rows('hosts').find(x=>x.userId===S.user()?.id);return html+`<div class="h-pad">${g(own?'我的主播等级与权限':'查看主播等级说明','/front/hostLevel/'+(own?.id||'H1001'),'h-secondary h-full')}${g('连线 PK 演示入口','/front/linkpk/'+(own?S.rows('lives').find(r=>r.hostId===own.id&&r.status==='直播中')?.id||'L1001':'L1001'),'h-secondary h-full')}</div>`;};
  for(const page of ['room','paid']){const old=Z.views[page];Z.views[page]=()=>{const id=Z.param||'L1001',p=E.currentPK(S.db,id);return old().replace('<aside class="h-room-floating">','<aside class="h-room-floating">'+g('⚔<small>'+(p?'PK '+p.scoreA+':'+p.scoreB:'连线PK')+'</small>','/front/linkpk/'+id,'h-floating'));};}
  const profile=Z.views.profile;Z.views.profile=()=>{const id=Z.param||'H1001',l=E.level(S.db,'host',id);return profile()+`<div class="h-pad">${g(e(l?.badgeIcon||'⭐')+' 主播等级：'+e(l?.name||'新秀主播')+' →','/front/hostLevel/'+id,'h-secondary h-full')}</div>`;};
  for(const page of ['live','activity']){const old=Z.views[page];Z.views[page]=()=>old().replaceAll('成长值 +10','成长值 +'+cfg().userSign);}
  function micRoom(){if(Z.page==='voice')return 'L1001';return Z.param&&Z.room(Z.param)?Z.param:'L1001';}
  function micSheet(){
    const u=S.user();if(!u){Z.needUser();return;}
    const l=E.viewerLink(S.db,u.id),mode=Z.view.micMode||'语音',lv=E.level(S.db,'user',u.id),id=micRoom();
    let content=`<div class="gx-pills">${['语音','视频'].map(v=>b(v,'micMode',{value:v},mode===v?'active':'')).join('')}</div><div class="gx-policy-note">当前 ${e(lv.name)} · 语音 ${lv.audioMic?'已开放':'未开放'} / 视频 ${lv.videoMic?'已开放':'未开放'}。房间 ${e(id)}；设备不采集声音或画面。</div>`;
    if(!l)content+=b('申请'+mode+'连麦','applyMic',{},'h-primary h-full')+g('查看升级条件','/front/level','h-link h-full');
    else if(l.status==='待回应')content+=`<div class="gx-match-empty"><h3>等待主播同意</h3><p>剩余 <b data-link-clock="${l.expiresAt}">${remaining(l.expiresAt)}</b> 秒</p></div>`+b('模拟主播同意','approveMic',{},'h-primary h-full')+b('模拟主播拒绝','rejectMic',{},'h-secondary h-full')+b('取消申请','cancelMic',{},'h-link h-full');
    else content+=`<div class="gx-match-empty"><h3>${l.status==='重连中'?'连接恢复中':'已在'+e(l.mode)+'麦位'}</h3><p>${l.muted?'麦位静音中':'麦位已开启，仅为示意'}</p></div>`+b(l.muted?'取消静音':'静音麦位','toggleMic',{},'h-primary h-full')+b('下麦','downMic',{},'h-secondary h-full');
    Z.sheet('观众连麦 / 主播审核',content+'<p class="h-form-error" role="alert"></p>');
  }
  const oldVoice=Z.views.voice;Z.views.voice=()=>{const l=E.viewerLink(S.db,S.user()?.id);Z.view.onMic=l?.status==='已连线';Z.view.micMuted=!!l?.muted;return oldVoice();};
  function operate(label,fn,toast='已更新本地演示状态。'){const res=S.commit(label,fn);Z.closeSheet();Z.render(true);if(toast)Z.toast(toast);return res;}
  Object.assign(Z.act,{
    levelPreview:({id})=>{Z.view.levelPreview=id;Z.render(true);},
    growthLog:({kind,id})=>{const list=S.rows('growthLedger').filter(r=>r.kind===kind&&r.target===id);Z.sheet('成长值明细',`<div class="gx-policy-note">累计成长 ${n(E.points(S.db,kind,id))}。回退只影响成长，不改变礼物扣费、PK 分数或分成。</div>${list.slice(0,80).map(r=>`<div class="gx-ledger"><div><b>${e(r.event)}</b><small>${Z.time(r.created)} · ${e(r.status)}</small><p>${e(r.reason||'')}</p></div><strong class="${r.delta<0?'negative':''}">${r.delta>0?'+':''}${n(r.delta)}</strong></div>`).join('')||Z.note('暂无成长记录。')}${list.length>80?Z.note('显示最近80条，其余可到后台检索导出。'):''}`);},
    pkRole:({value})=>{if(!['host','viewer'].includes(value))return;if(!Z.needUser())return;if(value==='host'){const r=Z.room(roomId()),h=Z.host(r.hostId);if(h.source==='h5'&&h.userId!==S.user().id)throw Error('仅能操作自己的主播房间或内置示例主播。');}Z.view.pkRole=value;Z.render(true);Z.toast(value==='host'?'进入本机演示主播视角，不是真实身份切换。':'已切换为观众视角。');},
    hostInvite:({room})=>{if(!Z.needUser())return;const list=S.rows('lives').filter(r=>r.id!==room&&E.alive(S.db,r.id));Z.sheet('邀请主播连线',Z.form('hostInvite',`<div class="gx-policy-note">须对方同意后建立连线。主播忙碌、等级不足或已有观众麦位时会拒绝发起。</div><label class="h-field"><span>对方主播</span><select name="opponent" required>${list.map(r=>`<option value="${e(r.id)}">${e(r.host)} · ${e(r.id)}</option>`).join('')}</select></label><label class="h-field"><span>连线模式</span><select name="mode"><option>视频</option><option>语音</option></select></label>${Z.submit('发送本地连线邀请')}`,{room}));},
    linkRespond:({id,action})=>operate('回应主播连线',d=>{const l=d.tables.links.find(x=>x.id===id);actorRoom(d,roomId());return E.respondLink(d,id,action);}),
    linkReason:({id,action})=>Z.sheet('连线拒绝原因',Z.form('linkReason',Z.textarea('reason','拒绝原因','例如：稍后再一起连线',200)+Z.submit('确认拒绝'),{id,action})),
    invitePK:({id})=>operate('主播邀请 PK',d=>{actorRoom(d,roomId());E.invitePK(d,id);},'PK 邀请已发出，等待对方确认。'),
    pkRespond:({id,action})=>operate('回应 PK 邀请',d=>{actorRoom(d,roomId());E.respondPK(d,id,action);}),
    pkReason:({id,action})=>Z.sheet('拒绝 PK',Z.form('pkReason',Z.textarea('reason','原因','请填写拒绝说明',200)+Z.submit('确认拒绝'),{id,action})),
    skipPK:({id})=>operate('模拟跳过准备',d=>{actorRoom(d,roomId());E.skipPrepare(d,id);}),
    simulatePKEnd:({id})=>Z.confirm('模拟正式倒计时到期', '只按本场已成功的礼物积分结算，不手动指定胜方。比分相同则为平局。',()=>operate('模拟PK到期',d=>{actorRoom(d,roomId());const p=d.tables.pkMatches.find(p=>p.id===id);if(d.tables.links.find(l=>l.id===p.linkId)?.status!=='已连线')throw Error('连线未恢复，不可结算为正常结果。');E.settle(d,id,Date.now(),true);}), '模拟到期并结算'),
    linkOffline:({id})=>operate('模拟连线中断',d=>{actorRoom(d,roomId());E.disconnect(d,id);}),
    linkRecover:({id})=>operate('模拟恢复连线',d=>{actorRoom(d,roomId());E.reconnect(d,id);}),
    linkMute:({id,side})=>operate('主播麦位静音',d=>{actorRoom(d,roomId());const l=d.tables.links.find(x=>x.id===id);if(l?.status!=='已连线')throw Error('连线当前不可操作。');l['muted'+side]=!l['muted'+side];}),
    endHostLink:({id})=>Z.confirm('结束当前主播连线', '进行中的 PK 将作废，无胜负。已完成礼物订单保留，不自动返还钻石。',()=>operate('主动结束主播连线',d=>{actorRoom(d,roomId());E.endLink(d,id,'主播主动结束连线');}), '确认结束',true),
    pkGifts:({id,side})=>{if(!Z.needUser())return;const p=S.rows('pkMatches').find(x=>x.id===id);if(p?.status!=='进行中')throw Error('当前不在 PK 计分阶段。');const gifts=Z.activeList('gifts').filter(g=>p.rules.giftScope==='全部上架礼物'||p.rules.giftIds.split(/[,，\s]+/).includes(g.id));Z.sheet('支持 '+rowName(side==='A'?p.left:p.right),Z.form('pkGift',`<div class="gx-policy-note">支持 ${side==='A'?'左':'右'} 方。计分＝成功扣除钻石 × ${p.rules.scorePerDiamond}。当前余额 ${n(S.user().diamonds)} 钻石。对局结束、断线或配置变价后，旧确认会被拦截。</div><label class="h-field"><span>本场可计分礼物</span><select name="giftId" required>${gifts.map(g=>`<option value="${e(g.id)}">${e(g.icon)} ${e(g.name)} · ${g.price} 钻石</option>`).join('')}</select></label>${Z.field('quantity','数量','number',1,'min="1" max="99" step="1" required')}${Z.submit('核对礼物与积分')}`,{id,side}));},
    pkDetail:({id})=>{const p=S.rows('pkMatches').find(p=>p.id===id);if(!p)return;const contributors=new Map();p.gifts.forEach(g=>{const k=g.side+':'+g.userId;contributors.set(k,(contributors.get(k)||0)+g.score);});Z.sheet('PK 对局详情',`<div class="gx-section"><h3>${e(p.winner)}</h3>${Z.tag(p.status)}</div><div class="gx-history-score">${p.scoreA} : ${p.scoreB}</div><p class="gx-footnote">${e(p.id)} · V${p.ruleVersion}</p><div class="gx-policy-note">本场快照：准备 ${p.rules.prepare} 秒 / 正式 ${p.rules.duration} 秒；每钻 ${p.rules.scorePerDiamond} 分；${e(p.rules.giftScope)}。运营改规则不追改本场。</div><h3>支持贡献</h3>${[...contributors].sort((a,b)=>b[1]-a[1]).map(([key,score])=>`<div class="gx-ledger"><b>${e(key)}</b><strong>${score} 分</strong></div>`).join('')||Z.note('暂无有效礼物贡献。')}<h3>事件轨迹</h3>${(p.events||[]).map(v=>`<div class="gx-event"><small>${Z.time(v.created)}</small><p>${e(v.label)}</p></div>`).join('')}${g('查看我的礼物订单','/front/orders','h-secondary h-full')}`);},
    mic:()=>{if(!Z.needUser())return;micSheet();},micMode:({value})=>{Z.view.micMode=value;micSheet();},
    applyMic:()=>{operate('观众申请连麦',d=>E.requestViewer(d,S.user(d,true),micRoom(),Z.view.micMode||'语音'));micSheet();},
    approveMic:()=>{operate('模拟主播接受观众连麦',d=>E.respondLink(d,E.viewerLink(d,S.user(d,true).id)?.id,'accept'));micSheet();},
    rejectMic:()=>Z.sheet('拒绝观众连麦',Z.form('rejectMic',Z.textarea('reason','处理说明','请填写拒绝原因',200)+Z.submit('模拟主播拒绝'))),
    cancelMic:()=>operate('观众取消连麦申请',d=>E.respondLink(d,E.viewerLink(d,S.user(d,true).id)?.id,'cancel')),
    toggleMic:()=>{operate('观众麦位静音',d=>{const l=E.viewerLink(d,S.user(d,true).id);if(l?.status!=='已连线')throw Error('请先连接麦位。');l.muted=!l.muted;});micSheet();},
    downMic:()=>operate('观众主动下麦',d=>E.endLink(d,E.viewerLink(d,S.user(d,true).id)?.id,'观众主动下麦'))
  });
  Object.assign(Z.forms,{
    hostInvite:({opponent,mode},{room})=>operate('主播连线邀请',d=>{actorRoom(d,room);E.requestHost(d,room,opponent,mode);},'邀请已发出；请显式模拟对方应答。'),
    linkReason:({reason},{id,action})=>operate('拒绝连线',d=>{actorRoom(d,roomId());E.respondLink(d,id,action,reason);}),
    pkReason:({reason},{id,action})=>operate('拒绝PK',d=>{actorRoom(d,roomId());E.respondPK(d,id,action,reason);}),
    rejectMic:({reason})=>operate('模拟拒绝观众连麦',d=>E.respondLink(d,E.viewerLink(d,S.user(d,true).id)?.id,'reject',reason)),
    pkGift:({giftId,quantity},{id,side})=>{
      const p=S.rows('pkMatches').find(p=>p.id===id),gift=S.rows('gifts').find(g=>g.id===giftId),q=Number(quantity);if(!p||!gift||!Number.isSafeInteger(q)||q<1||q>99)throw Error('请选择有效礼物和 1–99 的数量。');
      const room=side==='A'?p.left:p.right,price=gift.price,cost=price*q,token=S.id('PKG');E.checkGift(S.clone(S.db),S.user(),room,giftId,cost,{pkId:id,side});
      Z.confirm('确认 PK 礼物支持',`向 ${rowName(room)} 赠送 ${gift.name} × ${q}，扣除 ${cost} 演示钻石，为 ${side} 方增加 ${cost*p.rules.scorePerDiamond} 分。不是现金付款。`,()=>{S.gift(room,giftId,q,price,token,{pkId:id,side});Z.toast('送礼成功，扣费、成长、PK 积分已同步记录。');},'确认送礼并计分');
    }
  });
  // Preserve active audience mic state in storage; navigation does not silently erase a real request.
  const leave=Z.act.leaveRoom;
  Z.act.leaveRoom=()=>{const l=E.viewerLink(S.db,S.user()?.id);if(l)Z.confirm('离场并结束观众连麦？','离开后结束当前麦位或取消待应答申请，观看记录保留。',()=>{operate('观众离场下麦',d=>E.endLink(d,l.id,'观众离场'));Z.go('/front/live');},'确认离开');else leave();};
  let seconds=0,hostSession=null,lastTick=Date.now();
  function flushHost(){
    if(!seconds||!hostSession)return;const count=seconds,id=hostSession;seconds=0;
    try{S.commit('累计有效开播成长',d=>{const session=d.tables.sessions.find(s=>s.id===id);if(!session)return;const r=d.tables.lives.find(r=>r.id===session.roomId);if(!r)return;const before=session.effectiveSeconds||0;session.effectiveSeconds=before+count;const minutes=Math.floor((before+count)/60)-Math.floor(before/60);if(minutes>0)E.addGrowth(d,'host',r.hostId,'有效开播',minutes*d.settings.growthRules.hostMinute,'stream:'+id+':'+Math.floor((before+count)/60),'只计本人前台可见开播时间',d.settings.growthRules.hostMinuteCap);},true);}catch(err){Z.toast(err.message,true);}
  }
  Z.flushHostGrowth=flushHost;
  setInterval(()=>{
    const now=Date.now(),elapsed=Math.max(0,Math.min(1,Math.floor((now-lastTick)/1000)));lastTick=now;
    try{
      const preview=S.clone(S.db);E.sweep(preview,now);
      if(JSON.stringify(preview.tables.links)!==JSON.stringify(S.db.tables.links)||JSON.stringify(preview.tables.pkMatches)!==JSON.stringify(S.db.tables.pkMatches))S.commit('本地连线 / PK 到期处理',d=>E.sweep(d,now));
      document.querySelectorAll('[data-pk-clock]').forEach(el=>{if(E.activePK.includes(el.dataset.pkStatus))el.textContent=minute(remaining(Number(el.dataset.pkClock)));});
      document.querySelectorAll('[data-link-clock]').forEach(el=>el.textContent=remaining(Number(el.dataset.linkClock)));
      if(document.hidden||document.body.dataset.suite!=='front'||!['room','linkpk'].includes(Z.page)||S.config('general').maintenance)return;
      const r=Z.room(Z.param||'L1001'),h=r&&Z.host(r.hostId),u=S.user();
      if(r?.source==='h5'&&r.status==='直播中'&&h?.userId===u?.id&&Z.view.network!=='offline'){
        const session=S.rows('sessions').find(s=>s.roomId===r.id&&s.status==='直播中');if(session){if(hostSession!==session.id){flushHost();hostSession=session.id;}seconds+=elapsed;if(seconds>=15)flushHost();}
      }
    }catch(err){Z.toast('连线状态检查失败：'+err.message,true);}
  },1000);
  window.addEventListener('hashchange',flushHost);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushHost();lastTick=Date.now();});
})();
