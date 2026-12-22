/* Pure local domain helpers, shared by H5 and operations. No remote requests. */
'use strict';
(() => {
  const E=window.Engagement={},C=window.AdminCatalog;
  const clone=v=>JSON.parse(JSON.stringify(v));
  const uid=p=>p+'-'+(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)).slice(0,14);
  const day=(d,t=Date.now())=>new Intl.DateTimeFormat('sv-SE',{timeZone:d.settings.general.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));
  const rows=(d,kind)=>d.tables[kind==='host'?'hostLevels':'levels'].filter(l=>l.status==='已启用').sort((a,b)=>a.threshold-b.threshold);
  const target=(d,kind,id)=>kind==='user'?(d.h5?.users[id]||d.engagement.userGrowth?.[id]):d.engagement.hostGrowth[id];
  const points=(d,kind,id)=>target(d,kind,id)?.growth||0;
  const level=(d,kind,id)=>rows(d,kind).filter(l=>points(d,kind,id)>=l.threshold).at(-1)||rows(d,kind)[0];
  const name=(d,kind,id)=>(kind==='user'?(d.h5?.users[id]||d.tables.users.find(u=>u.id===id)):d.tables.hosts.find(h=>h.id===id))?.name||id;
  function hydrate(d){
    for(const [id,m] of Object.entries(C.modules))if(!Array.isArray(d.tables[id]))d.tables[id]=clone(m.rows);
    for(const [id,m] of Object.entries(C.settings))d.settings[id]={...clone(m.values),...d.settings[id]};
    const first=!d.engagement;
    d.engagement=d.engagement||{version:23,ruleVersion:1,hostGrowth:{},userSeeds:{},processed:[],changes:[]};
    const x=d.engagement;x.userGrowth=x.userGrowth||{};
    // Add missing permission columns without replacing the user's old V2.2 thresholds/names.
    d.tables.levels.forEach(l=>{const defaults=C.modules.levels.rows[Math.min(Math.max(1,l.sort||1),4)];for(const [k,v] of Object.entries(defaults))if(l[k]===undefined)l[k]=clone(v);});
    if(!d.tables.levels.some(l=>l.threshold===0))d.tables.levels.unshift(clone(C.modules.levels.rows[0]));
    if(first && d.settings.roomSettings.pkDuration)d.settings.pkRules.duration=d.settings.roomSettings.pkDuration;
    delete d.settings.roomSettings.pkDuration;
    for(const h of d.tables.hosts){
      if(!x.hostGrowth[h.id]){
        const growth=({H1001:1200,H1002:800,H1003:2500,H1004:120})[h.id]||0;
        x.hostGrowth[h.id]={id:h.id,growth,seed:growth};
        d.tables.growthLedger.push({id:uid('GS'),kind:'host',target:h.id,name:h.name,event:'迁移 / 演示初始值',delta:growth,balance:growth,reference:'seed:host:'+h.id,created:new Date().toISOString(),status:'基线',reason:'示例成长值；不是重新补发历史礼物。'});
      }
      h.level=level(d,'host',h.id)?.name||'未配置';
    }
    // Existing admin-only sample users receive a declared growth baseline, not a login or wallet.
    for(const u of d.tables.users.filter(u=>!d.h5?.users[u.id])){
      if(!x.userGrowth[u.id]){
        const legacy=rows(d,'user').find(l=>l.name===u.level),growth=legacy?.threshold||({VIP1:100,VIP2:1000,VIP3:5000})[u.level]||0;
        x.userGrowth[u.id]={id:u.id,growth,seed:growth};
        d.tables.growthLedger.push({id:uid('GS'),kind:'user',target:u.id,name:u.name,event:'运营样例用户初始值',delta:growth,balance:growth,reference:'seed:sample:'+u.id,created:new Date().toISOString(),status:'基线',reason:'仅迁移运营样例成长展示，不创建登录账户或增加钱包。'});
      }
      u.level=level(d,'user',u.id)?.name||'未配置';
    }
    for(const u of Object.values(d.h5?.users||{})){
      if(!u.dmCounts){u.dmCounts={};for(const [key,msgs] of Object.entries(u.messages||{}))if(d.tables.hosts.some(h=>h.id===key))for(const m of msgs)if(m.from==='me'){const date=day(d,Date.parse(m.created));u.dmCounts[date]=(u.dmCounts[date]||0)+1;}}
      if(!Object.hasOwn(x.userSeeds,u.id)){
        x.userSeeds[u.id]=u.growth||0;
        d.tables.growthLedger.push({id:uid('GS'),kind:'user',target:u.id,name:u.name,event:'迁移 / 演示初始值',delta:u.growth||0,balance:u.growth||0,reference:'seed:user:'+u.id,created:new Date().toISOString(),status:'基线',reason:'保留 V2.2 累计成长，不重算旧流水。'});
      }
      const r=d.tables.users.find(r=>r.id===u.id);if(r)r.level=level(d,'user',u.id)?.name||'未配置';
    }
    return d;
  }
  function addGrowth(d,kind,id,event,amount,reference,reason='',cap=null){
    if(!Number.isSafeInteger(amount)||amount<0)throw Error('成长增量必须是非负整数。');
    const key=kind+':'+id+':'+reference;if(d.engagement.processed.includes(key))return 0;
    const owner=target(d,kind,id);if(!owner)return 0;
    if(cap!==null){const used=d.tables.growthLedger.filter(r=>r.kind===kind&&r.target===id&&r.event===event&&r.day===day(d)&&r.delta>0).reduce((a,r)=>a+r.delta,0);amount=Math.min(amount,Math.max(0,cap-used));}
    if(!Number.isSafeInteger(owner.growth+amount))throw Error('成长值超出安全范围。');
    const old=level(d,kind,id);d.engagement.processed.push(key);owner.growth+=amount;
    if(amount>0)d.tables.growthLedger.unshift({id:uid('GX'),kind,target:id,name:name(d,kind,id),event,delta:amount,balance:owner.growth,reference,day:day(d),created:new Date().toISOString(),status:'已入账',reason:reason+'；规则版本 '+d.engagement.ruleVersion});
    const current=level(d,kind,id);
    if(old?.id!==current?.id&&kind==='user'&&d.h5?.users[id])d.h5.users[id].messages.system.push({id:uid('GN'),from:'system',text:'成长等级更新为 '+current.name+'，当前成长 '+owner.growth+'。',created:new Date().toISOString(),read:false});
    return amount;
  }
  function reverseGrowth(d,id,reason){
    const r=d.tables.growthLedger.find(x=>x.id===id);if(!r||r.status!=='已入账'||r.delta<=0)throw Error('此记录不可回退，或已处理。');
    if(reason.trim().length<2)throw Error('请填写回退原因。');
    const u=target(d,r.kind,r.target);if(!u)throw Error('对象不存在。');const actual=Math.min(u.growth,r.delta);u.growth-=actual;r.status='已回退';
    d.tables.growthLedger.unshift({id:uid('GR'),kind:r.kind,target:r.target,name:r.name,event:'成长回退',delta:-actual,balance:u.growth,reference:r.id,day:day(d),created:new Date().toISOString(),status:'反向记录',reason:reason+'；只回退成长，不退款或改变 PK。'});
  }
  function gate(d,u,permission,extra={}){
    if(!u)throw Error('请先登录演示账号。');
    if(d.tables.users.find(r=>r.id===u.id)?.status==='已封禁')throw Error('账号已封禁；等级不能越过安全限制。');
    if(d.settings.general.maintenance)throw Error('平台维护中，暂不可执行互动操作。');
    const l=level(d,'user',u.id);if(!l)throw Error('用户等级未配置。');
    const label={chatEnabled:'公屏发言',giftEnabled:'赠送礼物',dmEnabled:'主播私聊',audioMic:'语音连麦',videoMic:'视频连麦',pkSupport:'PK 礼物支持'};
    if(label[permission]&&!l[permission]){const next=rows(d,'user').find(x=>x.threshold>u.growth&&x[permission]);throw Error('当前 '+l.name+' 未开放'+label[permission]+(next?'；达到 '+next.name+'（'+next.threshold+' 成长）后可使用。':'；请查看等级权益或联系运营。'));}
    if(['chatEnabled','dmEnabled','audioMic','videoMic'].includes(permission)&&d.tables.users.find(r=>r.id===u.id)?.status==='禁言中')throw Error('禁言期间不可发言、私聊或连麦，等级不能豁免。');
    if(permission==='follow'&&u.following.length>=l.followMax)throw Error('已达到 '+l.name+' 的关注上限 '+l.followMax+' 位。');
    if(extra.cost>l.giftMax)throw Error('超过 '+l.name+' 的单笔礼物上限 '+l.giftMax+' 演示钻石。');
    return l;
  }
  function hostGate(d,id,permission,mode='语音'){
    if(d.settings.general.maintenance)throw Error('平台维护中。');
    const h=d.tables.hosts.find(x=>x.id===id);if(!h||h.status!=='正常')throw Error('主播不可用或已封禁。');
    const ownUser=d.tables.users.find(r=>r.id===h.userId);if(ownUser&&ownUser.status==='已封禁')throw Error('主播关联用户已封禁。');
    if(h.source==='h5'&&!d.tables.verifications.some(v=>v.userId===h.userId&&v.status==='已通过'))throw Error('主播认证尚未通过。');
    const l=level(d,'host',id);if(!l?.canLive)throw Error('主播当前等级不允许开播或继续直播互动。');if(!l?.[permission])throw Error(l?.name+' 尚未开放此主播权限，请查看主播成长页。');
    if(mode==='视频'&&!l.videoLink)throw Error('当前主播等级不支持视频连线。');return l;
  }
  function validate(d){
    for(const id of ['levels','hostLevels']){
      const all=d.tables[id],active=all.filter(l=>l.status==='已启用').sort((a,b)=>a.sort-b.sort);
      if(!active.some(l=>l.threshold===0&&l.sort===0))return '必须保留已启用的 0 级、0 成长基础等级。';
      if(new Set(all.map(x=>x.sort)).size!==all.length||new Set(all.map(x=>x.threshold)).size!==all.length)return '同类等级的序号与成长门槛均不可重复（包含停用记录）。';
      if(new Set(all.map(x=>x.name.trim())).size!==all.length)return '同类等级名称不可重复。';
      const sorted=all.slice().sort((a,b)=>a.sort-b.sort);for(let i=1;i<sorted.length;i++)if(sorted[i].threshold<=sorted[i-1].threshold)return '累计成长门槛必须按等级序号严格递增。';
      if(id==='levels')for(const l of all){if(l.videoMic&&!l.audioMic)return '视频连麦权限必须同时开通语音连麦。';if(l.pkSupport&&!l.giftEnabled)return '允许 PK 送礼必须同时允许送礼。';if(l.dmEnabled&&l.dmDaily<1)return '开启私聊时每日消息上限至少为 1。';}
      if(id==='hostLevels')for(const l of all){if(l.canPK&&(!l.hostLink||!l.canLive))return '开启 PK 必须允许开播与主播连线。';if(l.videoLink&&!l.hostLink)return '视频连线必须先开通主播连线。';}
    }
    const p=d.settings.pkRules;
    if(p.giftScope==='指定礼物'){const ids=String(p.giftIds||'').split(/[,，\s]+/).filter(Boolean);if(!ids.length||ids.some(id=>!d.tables.gifts.some(g=>g.id===id)))return '请填写有效的计分礼物 ID；至少一项，且不可引用不存在的礼物。';}
    return '';
  }
  function configSignature(d){return JSON.stringify([d.tables.levels,d.tables.hostLevels,d.settings.growthRules,d.settings.pkRules,d.settings.linkRules,d.settings.roomSettings]);}
  function impact(old,next){
    const list=[];for(const kind of ['user','host'])for(const id of Object.keys(kind==='user'?{...(old.engagement?.userGrowth||{}),...(old.h5?.users||{})}:old.engagement?.hostGrowth||{})){
      const a=level(old,kind,id),b=level(next,kind,id);if(JSON.stringify(a)!==JSON.stringify(b))list.push({kind,id,name:name(old,kind,id),before:a?.name||'—',after:b?.name||'—'});
    }return list;
  }
  function onPublish(next,old,reason){
    if(!old.engagement||configSignature(next)===configSignature(old))return;
    next.engagement.ruleVersion=old.engagement.ruleVersion+1;
    const affected=impact(old,next);next.engagement.changes.unshift({version:next.engagement.ruleVersion,created:new Date().toISOString(),reason,affected,before:JSON.parse(configSignature(old)),after:JSON.parse(configSignature(next))});next.engagement.changes=next.engagement.changes.slice(0,50);
    for(const a of affected.filter(x=>x.kind==='user'&&next.h5?.users[x.id]))next.h5.users[a.id].messages.system.push({id:uid('NC'),from:'system',text:'运营更新等级规则：'+a.before+' → '+a.after+'。权限按当前规则生效，历史订单不变。',created:new Date().toISOString(),read:false});
  }
  Object.assign(E,{clone,uid,day,hydrate,rows,points,level,target,addGrowth,reverseGrowth,gate,hostGate,validate,impact,onPublish});
})();
