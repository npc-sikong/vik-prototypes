/* Local invitation / link / PK state machines. Real RTC and server authority are out of scope. */
'use strict';
(() => {
  const E=window.Engagement, activeLinks=['待回应','已连线','重连中'], activePK=['待回应','准备中','进行中'];
  const iso=t=>new Date(t).toISOString();
  const alive=(d,id)=>{const r=d.tables.lives.find(r=>r.id===id);return !!r&&r.status==='直播中'&&d.tables.hosts.some(h=>h.id===r.hostId&&h.status==='正常')&&!d.tables.users.some(u=>u.id===d.tables.hosts.find(h=>h.id===r.hostId)?.userId&&u.status==='已封禁');};
  function room(d,id){const r=d.tables.lives.find(r=>r.id===id);if(!alive(d,id))throw Error('房间已关闭或主播受限。');return r;}
  function link(d,id){const r=d.tables.links.find(r=>r.id===id);if(!r)throw Error('连线记录不存在。');return r;}
  function match(d,id){const p=d.tables.pkMatches.find(p=>p.id===id);if(!p)throw Error('PK 对局不存在。');return p;}
  const currentLink=(d,roomId)=>d.tables.links.find(l=>l.kind==='主播连线'&&[l.left,l.right].includes(roomId)&&activeLinks.includes(l.status));
  const currentPK=(d,roomId)=>d.tables.pkMatches.find(p=>[p.left,p.right].includes(roomId)&&activePK.includes(p.status));
  const viewerLink=(d,userId)=>d.tables.links.find(l=>l.kind==='观众连麦'&&l.userId===userId&&activeLinks.includes(l.status));
  function lineRules(d,mode){if(d.settings.general.maintenance)throw Error('平台维护中。');if(!d.settings.roomSettings.mic)throw Error('平台已关闭连线 / 连麦入口。');if(!['语音','视频'].includes(mode))throw Error('请选择语音或视频。');if(!d.settings.linkRules[mode==='语音'?'audio':'video'])throw Error('该媒体模式已被运营关闭。');}
  function event(r,label,t=Date.now()){r.events=r.events||[];r.events.push({created:iso(t),label});r.summary=label;}
  function endLink(d,id,reason='主动结束',t=Date.now()){
    const l=link(d,id);if(!activeLinks.includes(l.status))throw Error('此连线已经结束，不重复处理。');
    l.status='已结束';l.ended=iso(t);event(l,reason,t);
    d.tables.pkMatches.filter(p=>p.linkId===id&&activePK.includes(p.status)).forEach(p=>voidPK(d,p.id,'连线结束：'+reason,t));return l;
  }
  function voidPK(d,id,reason,t=Date.now()){
    const p=match(d,id);if(!activePK.includes(p.status))throw Error('终态对局不可再次作废或改判。');
    p.status='已作废';p.winner='无胜负';p.ended=iso(t);p.reason=reason;event(p,reason+'；礼物订单保留，不自动退款。',t);return p;
  }
  function settle(d,id,t=Date.now(),simulation=false){
    const p=match(d,id);if(p.status==='已结束')return p;
    if(p.status!=='进行中')throw Error('只有进行中的 PK 可以按到期规则结算。');
    if(link(d,p.linkId).status!=='已连线')throw Error('连线尚未恢复，不可结算正常胜负。');
    if(!simulation&&t<p.endsAt)throw Error('倒计时尚未结束。');
    p.status='已结束';p.ended=iso(t);p.winner=p.scoreA===p.scoreB?'平局':p.scoreA>p.scoreB?'左方获胜':'右方获胜';
    p.earlySimulation=simulation;p.result={scoreA:p.scoreA,scoreB:p.scoreB,winner:p.winner,ruleVersion:p.ruleVersion,created:iso(t)};
    event(p,simulation?'演示控制：模拟倒计时到期，按当前分数结算；未指定赢家。':'正式倒计时到期，按本场礼物积分结算。',t);return p;
  }
  function sweep(d,t=Date.now()){
    for(const l of d.tables.links){
      if(!activeLinks.includes(l.status))continue;
      const cfg=d.settings.linkRules;
      const blocked=d.settings.general.maintenance||!alive(d,l.left)||(l.kind==='主播连线'&&!alive(d,l.right))||!d.settings.roomSettings.mic||!cfg[l.mode==='语音'?'audio':'video'];
      let userBlocked=false;
      if(l.kind==='观众连麦')try{E.hostGate(d,room(d,l.left).hostId,'canLive',l.mode);E.gate(d,d.h5?.users[l.userId],l.mode==='语音'?'audioMic':'videoMic');}catch{userBlocked=true;}
      if(blocked||userBlocked){endLink(d,l.id,'平台 / 房间 / 账号或当前权限不允许，连线终止',t);continue;}
      if(l.status==='待回应'&&t>=l.expiresAt){l.status='已超时';l.ended=iso(t);event(l,'邀请超时，未建立媒体连接。',t);continue;}
      if(l.status==='重连中'&&t>=l.reconnectUntil){endLink(d,l.id,'断线宽限到期',t);continue;}
      // Host capability changes take effect for active links; room-seat reductions are applied below.
      if(l.kind==='主播连线')try{E.hostGate(d,room(d,l.left).hostId,'hostLink',l.mode);E.hostGate(d,room(d,l.right).hostId,'hostLink',l.mode);}catch{endLink(d,l.id,'主播等级已不允许当前连线',t);}
    }
    for(const r of d.tables.lives){
      if(!alive(d,r.id))continue;
      const max=Math.min(d.settings.roomSettings.seats,E.level(d,'host',r.hostId)?.seats||1);
      d.tables.links.filter(l=>l.kind==='观众连麦'&&l.left===r.id&&['已连线','重连中'].includes(l.status)).sort((a,b)=>(a.connectedAt||0)-(b.connectedAt||0)).slice(max).forEach(l=>endLink(d,l.id,'麦位上限降低，超出席位按后上麦先退出处理。',t));
    }
    for(const p of d.tables.pkMatches){
      if(!activePK.includes(p.status))continue;
      const l=d.tables.links.find(l=>l.id===p.linkId);
      if(!d.settings.roomSettings.pk||!l||!['已连线','重连中'].includes(l.status)||!alive(d,p.left)||!alive(d,p.right)){voidPK(d,p.id,'PK 总开关、连线或房间状态发生变化',t);continue;}
      try{E.hostGate(d,room(d,p.left).hostId,'canPK');E.hostGate(d,room(d,p.right).hostId,'canPK');}catch{voidPK(d,p.id,'主播当前等级或账号不允许 PK',t);continue;}
      if(p.status==='待回应'&&t>=p.expiresAt){p.status='已超时';p.ended=iso(t);event(p,'PK 邀请超时，连线保持。',t);continue;}
      if(p.status==='准备中'&&t>=p.startsAt){p.status='进行中';event(p,'准备结束，开始计分。',t);}
      if(p.status==='进行中'&&t>=p.endsAt){if(l.status==='重连中')voidPK(d,p.id,'PK 到期时仍断线，本场作废无胜负',t);else settle(d,p.id,t);}
    }
  }
  function requestViewer(d,u,roomId,mode='语音',t=Date.now()){
    sweep(d,t);lineRules(d,mode);E.gate(d,u,mode==='语音'?'audioMic':'videoMic');const r=room(d,roomId);E.hostGate(d,r.hostId,'canLive',mode);
    if(viewerLink(d,u.id))throw Error('已有待处理或进行中的连麦，不可重复申请。');
    if(currentLink(d,roomId))throw Error('主播正在与另一主播连线，请稍后申请观众麦位。');
    const count=d.tables.links.filter(l=>l.kind==='观众连麦'&&l.left===roomId&&['已连线','重连中'].includes(l.status)).length;
    if(count>=Math.min(d.settings.roomSettings.seats,E.level(d,'host',r.hostId).seats))throw Error('当前麦位已满。');
    const l={id:E.uid('LK'),kind:'观众连麦',left:roomId,right:u.id,userId:u.id,hostId:r.hostId,mode,status:'待回应',created:iso(t),expiresAt:t+d.settings.linkRules.inviteTimeout*1000,muted:false,ruleVersion:d.engagement.ruleVersion,rules:E.clone(d.settings.linkRules),source:'h5'};
    event(l,'用户申请连麦，等待主播同意。',t);d.tables.links.unshift(l);return l;
  }
  function requestHost(d,left,right,mode='视频',t=Date.now()){
    sweep(d,t);lineRules(d,mode);if(left===right)throw Error('不能邀请同一房间。');
    for(const id of [left,right]){
      const r=room(d,id);E.hostGate(d,r.hostId,'hostLink',mode);
      if(currentLink(d,id)||d.tables.links.some(l=>l.kind==='观众连麦'&&l.left===id&&activeLinks.includes(l.status)))throw Error('一方正在连线或处理观众麦位，请先结束后重试。');
    }
    const l={id:E.uid('LK'),kind:'主播连线',left,right,mode,status:'待回应',created:iso(t),expiresAt:t+d.settings.linkRules.inviteTimeout*1000,rules:E.clone(d.settings.linkRules),ruleVersion:d.engagement.ruleVersion,mutedA:false,mutedB:false,source:'h5'};
    event(l,'主播发出连线邀请；不会自动接受。',t);d.tables.links.unshift(l);return l;
  }
  function respondLink(d,id,action,reason='',t=Date.now()){
    sweep(d,t);const l=link(d,id);if(l.status!=='待回应')throw Error('邀请已处理或超时，不可重复回应。');
    if(!['accept','reject','cancel'].includes(action))throw Error('无效的连线操作。');
    if(action==='reject'&&reason.trim().length<2)throw Error('请填写至少 2 字的拒绝原因。');
    if(action==='accept'){
      lineRules(d,l.mode);
      if(l.kind==='观众连麦'){
        E.gate(d,d.h5.users[l.userId],l.mode==='语音'?'audioMic':'videoMic');const r=room(d,l.left);
        const current=d.tables.links.filter(x=>x.kind==='观众连麦'&&x.left===l.left&&['已连线','重连中'].includes(x.status)).length;
        if(current>=Math.min(d.settings.roomSettings.seats,E.level(d,'host',r.hostId).seats))throw Error('麦位已满，不能再接受申请。');
        if(currentLink(d,l.left))throw Error('房间正在主播连线，无法接受观众上麦。');
      }
      l.status='已连线';l.connectedAt=t;event(l,'对方明确同意，建立本地'+l.mode+'连线示意。',t);
    }else{l.status=action==='reject'?'已拒绝':'已取消';l.ended=iso(t);event(l,reason||'发起方取消邀请。',t);}return l;
  }
  function disconnect(d,id,t=Date.now()){
    sweep(d,t);const l=link(d,id);if(l.status!=='已连线')throw Error('当前状态不能模拟断线。');
    l.status='重连中';l.reconnectUntil=t+l.rules.reconnectGrace*1000;event(l,'连接中断，PK 倒计时不暂停，暂不接受本场计分礼物。',t);
  }
  function reconnect(d,id,t=Date.now()){
    sweep(d,t);const l=link(d,id);if(l.status!=='重连中')throw Error('宽限已过或当前不需要恢复。');l.status='已连线';event(l,'宽限内恢复连接。',t);
  }
  function invitePK(d,linkId,t=Date.now()){
    sweep(d,t);const l=link(d,linkId);
    if(l.kind!=='主播连线'||l.status!=='已连线')throw Error('须先完成两位主播之间的连线。');
    if(!d.settings.roomSettings.pk)throw Error('运营已关闭 PK。');
    for(const id of [l.left,l.right]){E.hostGate(d,room(d,id).hostId,'canPK');if(currentPK(d,id))throw Error('已有待处理或进行中的 PK。');}
    const previous=d.tables.pkMatches.filter(p=>p.ended&&[p.left,p.right].some(id=>[l.left,l.right].includes(id))).sort((a,b)=>Date.parse(b.ended)-Date.parse(a.ended))[0];
    if(previous&&t-Date.parse(previous.ended)<d.settings.pkRules.cooldown*1000)throw Error('仍在 PK 冷却时间内，请稍后再发起。');
    const p={id:E.uid('PK'),linkId,left:l.left,right:l.right,status:'待回应',created:iso(t),expiresAt:t+d.settings.pkRules.inviteTimeout*1000,rules:E.clone(d.settings.pkRules),ruleVersion:d.engagement.ruleVersion,scoreA:0,scoreB:0,winner:'未产生',gifts:[],source:'h5'};
    event(p,'已邀请 PK，等待对方主播应答；规则已锁定。',t);d.tables.pkMatches.unshift(p);return p;
  }
  function respondPK(d,id,action,reason='',t=Date.now()){
    sweep(d,t);const p=match(d,id);if(p.status!=='待回应')throw Error('PK 邀请已处理或超时。');
    if(!['accept','reject','cancel'].includes(action))throw Error('无效的 PK 回应。');
    if(action==='accept'){
      if(link(d,p.linkId).status!=='已连线')throw Error('请恢复主播连线后再接受 PK。');
      p.status=p.rules.prepare?'准备中':'进行中';p.startsAt=t+p.rules.prepare*1000;p.endsAt=p.startsAt+p.rules.duration*1000;
      event(p,'对方接受 PK，准备 '+p.rules.prepare+' 秒，正式时长 '+p.rules.duration+' 秒。',t);
    }else{if(action==='reject'&&reason.trim().length<2)throw Error('请填写拒绝原因。');p.status=action==='reject'?'已拒绝':'已取消';p.ended=iso(t);event(p,reason||'邀请已取消，连线继续。',t);}return p;
  }
  function skipPrepare(d,id,t=Date.now()){
    const p=match(d,id);if(p.status!=='准备中')throw Error('当前不在准备阶段。');p.status='进行中';p.startsAt=t;p.endsAt=t+p.rules.duration*1000;event(p,'演示控制：跳过准备倒计时，正式时长不变。',t);
  }
  function giftContext(d,roomId,t=Date.now()){
    const p=currentPK(d,roomId);if(!p||p.status!=='进行中'||t>=p.endsAt)return null;
    return {pkId:p.id,side:p.left===roomId?'A':'B',version:p.ruleVersion};
  }
  function checkGift(d,u,roomId,giftId,cost,expected=null,t=Date.now()){
    sweep(d,t);E.gate(d,u,'giftEnabled',{cost});const context=giftContext(d,roomId,t);
    if(expected?.pkId&&(!context||context.pkId!==expected.pkId||context.side!==expected.side))throw Error('PK 状态已变化，本次确认失效；没有扣费，请重新选择。');
    if(!context)return null;
    E.gate(d,u,'pkSupport');const p=match(d,context.pkId);
    if(link(d,p.linkId).status!=='已连线')throw Error('PK 连线暂时中断，当前不接收礼物支持。');
    if(p.rules.giftScope==='指定礼物'&&!p.rules.giftIds.split(/[,，\s]+/).includes(giftId)){
      if(expected?.pkId)throw Error('本礼物不在本场计分范围内；请选可计分礼物。');return null;
    }
    return context;
  }
  function scoreGift(d,context,order,cost,userId,giftId,t=Date.now()){
    if(!context)return;const p=match(d,context.pkId);if(p.gifts.some(g=>g.order===order))return;
    const score=cost*p.rules.scorePerDiamond;if(!Number.isSafeInteger(score+p.scoreA+p.scoreB))throw Error('本场积分超过安全整数上限。');
    p['score'+context.side]+=score;p.gifts.push({order,userId,giftId,side:context.side,cost,score,created:iso(t)});event(p,'成功订单 '+order+' 为 '+context.side+' 方增加 '+score+' 分。',t);
    const record=d.tables.giftRecords.find(g=>g.id===order);if(record){record.pkId=p.id;record.pkSide=context.side;record.pkScore=score;record.pkRuleVersion=p.ruleVersion;}
  }
  Object.assign(E,{activeLinks,activePK,alive,room,currentLink,currentPK,viewerLink,endLink,voidPK,settle,sweep,requestViewer,requestHost,respondLink,disconnect,reconnect,invitePK,respondPK,skipPrepare,giftContext,checkGift,scoreGift});
})();
