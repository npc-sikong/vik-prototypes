/* Shared local prototype store. No request is sent to a payment, live, identity or game service. */
'use strict';
window.ZH = window.ZH || {};
(() => {
  const Z=window.ZH, C=window.AdminCatalog, KEY='zhibo-admin-prototype-v2';
  const clone=v=>JSON.parse(JSON.stringify(v));
  const id=p=>p+'-'+(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)).slice(0,16);
  const now=()=>new Date().toISOString();
  let available=true, warning='', db;
  const initial=()=>({version:C.version,revision:0,tables:Object.fromEntries(Object.entries(C.modules).map(([k,v])=>[k,clone(v.rows)])),settings:Object.fromEntries(Object.entries(C.settings).map(([k,v])=>[k,clone(v.values)])),roles:clone(C.roles),logs:[]});
  function valid(x){return x && x.version===2 && Number.isInteger(x.revision) && x.tables && x.settings && x.roles && Array.isArray(x.logs);}
  function raw(){try{const s=localStorage.getItem(KEY);if(!s)return null;const x=JSON.parse(s);if(!valid(x))throw Error('不兼容的本地数据');return x;}catch(e){available=false;warning='浏览器未允许保存或旧数据不兼容；现在仅保留在当前页面。旧数据未被覆盖。';return null;}}
  function business(d=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:db?.settings?.general?.timezone||'Asia/Shanghai',dateStyle:'short',timeStyle:'medium',hour12:false}).format(d).replace(' ','T');}
  const day=()=>business().slice(0,10);
  function entry(d,u,key,delta,kind,order){
    if(!Number.isSafeInteger(delta)||!Number.isSafeInteger(u[key]+delta)||u[key]+delta<0)throw Error('余额不足或金额无效，未产生扣费。');
    u[key]+=delta;
    d.tables.ledger.unshift({id:id('HTX'),account:u.name,userId:u.id,currency:key==='coins'?'演示币':'演示钻石',kind,delta,balance:u[key],orderId:order,created:now(),status:'已记账',source:'h5'});
    const r=d.tables.users.find(v=>v.id===u.id);if(r)r.balance=u.coins;
  }
  function makeUser(d,uid,name,account){
    const u={id:uid,name,account,avatar:'🌸',bio:'把平凡的日子，过成喜欢的样子。',city:'成都',coins:0,diamonds:0,growth:0,following:[],reminders:[],history:[],favorites:[],liked:[],orders:[],messages:{system:[{id:id('M'),from:'system',text:'欢迎来到 zhibo！本次操作仅作用于本机演示数据，不会真实支付或发送消息。',created:now(),read:false}],support:[]},roomMessages:{},lastChat:{},signDays:[],claims:[],watch:{},joinedActivities:[],unlocked:[],paidUntil:{},previewUsed:{},settings:{消息提醒:true,礼物特效:true,免打扰:false,公开礼物墙:true},vipUntil:0,creator:null};
    d.tables.users.push({id:uid,name,phone:'本机演示账号',level:'普通',balance:0,registered:now(),status:'正常',note:'H5 本地用户，无真实个人资料',source:'h5'});
    entry(d,u,'coins',1000,'演示初始额度','OPEN-'+uid);entry(d,u,'diamonds',1000,'演示初始额度','OPEN-'+uid);
    return u;
  }
  function hydrate(d){
    if(!d.h5||d.h5.version!==22){d.h5={version:22,activeUserId:'U_DEMO',users:{},credentials:{},gameRecords:[]};d.h5.users.U_DEMO=makeUser(d,'U_DEMO','远山来信','demo_visitor');}
    for(const k of Object.keys(C.modules))if(!Array.isArray(d.tables[k]))d.tables[k]=clone(C.modules[k].rows);
    window.Engagement.hydrate(d);return d;
  }
  db=hydrate(raw()||initial());
  if(available){try{localStorage.setItem(KEY,JSON.stringify(db));}catch(e){available=false;warning='本地存储不可写，本次体验只保留在当前页面。';}}
  function broadcast(quiet=false){
    window.dispatchEvent(new CustomEvent('zhibo:state',{detail:{quiet}}));
    const f=document.getElementById('suite-admin-frame');
    if(f?.contentWindow)f.contentWindow.postMessage({type:'zhibo-shared:state',db},'*');
  }
  function commit(label,fn,quiet=false){
    if(available){const latest=raw();if(latest && latest.revision>=db.revision)db=hydrate(latest);}
    const next=clone(db);window.Engagement.hydrate(next);window.Engagement.sweep(next);const result=fn(next);window.Engagement.hydrate(next);window.Engagement.sweep(next);
    next.revision=db.revision+1;
    next.logs.unshift({id:id('HLOG'),created:now(),actor:'H5 本地用户',module:'H5 用户交互',entity:next.h5.activeUserId||'guest',action:label,reason:'纯本地交互演示',before:null,after:{result:typeof result==='string'?result:label}});
    next.logs=next.logs.slice(0,500);
    if(available){try{const latest=localStorage.getItem(KEY);if(latest&&JSON.parse(latest).revision!==db.revision)throw Error('其他标签页已更新数据，请重试。');localStorage.setItem(KEY,JSON.stringify(next));}catch(e){throw Error('保存失败，操作未生效：'+e.message);}}
    db=next;broadcast(quiet);return result;
  }
  function user(d=db,required=false){const u=d.h5.users[d.h5.activeUserId];if(!u&&required)throw Error('请先登录演示账号。');if(u&&required&&d.tables.users.find(r=>r.id===u.id)?.status==='已封禁')throw Error('该演示账号已被限制，请通过客服提交申诉。');return u||null;}
  function active(r){const t=business();return ['直播中','正常','已上架','已启用'].includes(r.status)&&(!r.start||t>=r.start)&&(!r.end||t<=r.end+(r.end.length===16?':59':''));}
  function rows(k){return db.tables[k]||[];}
  function config(k){return db.settings[k]||{};}
  function item(d,k,key){const r=d.tables[k].find(x=>x.id===key);if(!r)throw Error('内容不存在或已被移除。');return r;}
  function live(d,key){const r=item(d,'lives',key);if(r.status!=='直播中'||d.tables.hosts.find(h=>h.id===r.hostId)?.status==='已封禁')throw Error('直播已结束或暂不可用，请返回首页。');return r;}
  function notify(u,text){u.messages.system.push({id:id('M'),from:'system',text,created:now(),read:false});}
  function follow(host){return commit('关注状态',d=>{const u=user(d,true);item(d,'hosts',host);if(u.following.includes(host))u.following=u.following.filter(x=>x!==host);else{window.Engagement.gate(d,u,'follow');u.following.push(host);window.Engagement.addGrowth(d,'user',u.id,'首次关注',d.settings.growthRules.userFollow,'follow:'+host);window.Engagement.addGrowth(d,'host',host,'首次获得关注',d.settings.growthRules.hostFollower,'follower:'+u.id);}return u.following.includes(host)?'已关注主播':'已取消关注';});}
  function visit(room){return commit('观看记录',d=>{const u=user(d);if(!u)return;const r=item(d,'lives',room);u.history=[{room:r.id,created:now()},...u.history.filter(x=>x.room!==room)].slice(0,100);const l=window.Engagement.level(d,'user',u.id),key='entry:'+u.id+':'+room+':'+day();if(l?.entryEffect&&!d.engagement.processed.includes(key)){u.roomMessages[room]=[...(u.roomMessages[room]||[]),{id:id('EN'),name:'进场提示',text:l.badgeIcon+' '+u.name+' · '+l.name+' 来到直播间',created:now()}].slice(-100);d.engagement.processed.push(key);}});}
  function consume(d,u,key,amount,type,order){if(!Number.isSafeInteger(amount)||amount<1)throw Error('金额须为正整数。');entry(d,u,key,-amount,type,order);}
  function gift(room,giftId,quantity,expectedPrice,token,expectedPK=null){return commit('赠送礼物',d=>{
    const u=user(d,true);if(u.orders.some(o=>o.id===token))return '订单已经完成，不重复扣费。';
    const r=live(d,room),g=item(d,'gifts',giftId);
    if(!r.gift||!d.settings.roomSettings.gift||!active(g))throw Error('礼物已下架或房间礼物入口已关闭。');
    if(g.price!==expectedPrice)throw Error('礼物价格已变化，请重新选择并确认。');
    if(!Number.isSafeInteger(quantity)||quantity<1||quantity>99)throw Error('礼物数量须为 1–99 的整数。');
    const cost=g.price*quantity,pkContext=window.Engagement.checkGift(d,u,room,giftId,cost,expectedPK);consume(d,u,'diamonds',cost,'礼物消耗',token);window.Engagement.addGrowth(d,'user',u.id,'赠送礼物',cost*d.settings.growthRules.userGift,'gift:'+token);window.Engagement.addGrowth(d,'host',r.hostId,'收到礼物',cost*d.settings.growthRules.hostGift,'gift:'+token);
    u.orders.unshift({id:token,type:'gift',name:g.name,room,quantity,total:cost,currency:'演示钻石',created:now(),status:'已完成'});
    d.tables.giftRecords.unshift({id:token,user:u.name,userId:u.id,host:r.host,roomId:room,gift:g.name+' / '+g.price,giftId,quantity,cost,created:now(),status:'已完成',source:'h5'});
    window.Engagement.scoreGift(d,pkContext,token,cost,u.id,giftId);
    u.roomMessages[room]=[...(u.roomMessages[room]||[]),{id:id('GM'),userId:u.id,name:u.name,text:'送出 '+g.name+' × '+quantity,kind:'gift',created:now()}].slice(-100);
    return '已送出 '+g.name+' × '+quantity;
  });}
  function chat(room,text){return commit('直播公屏',d=>{
    const u=user(d,true),r=live(d,room),l=window.Engagement.gate(d,u,'chatEnabled'),c={...d.settings.roomSettings,interval:Math.max(d.settings.roomSettings.interval,l.chatInterval),length:Math.min(d.settings.roomSettings.length,l.chatLength)},textValue=text.trim();
    if(d.tables.users.find(v=>v.id===u.id)?.status==='禁言中')throw Error('账号正在禁言中，暂时不能发言。');
    if(!r.chat||!c.chat)throw Error('当前房间已关闭公屏。');
    if(!textValue||textValue.length>c.length)throw Error('请输入 1–'+c.length+' 字的消息。');
    if(c.links&&/(https?:\/\/|www\.)/i.test(textValue))throw Error('公屏不允许发布外部链接。');
    const bad=d.tables.words.find(w=>active(w)&&textValue.includes(w.word||w.name));if(bad)throw Error('内容包含受限词，请修改后再发。');
    if(Date.now()-(u.lastChat[room]||0)<c.interval*1000)throw Error('发言太快，请稍等 '+c.interval+' 秒。');
    u.lastChat[room]=Date.now();u.roomMessages[room]=[...(u.roomMessages[room]||[]),{id:id('CM'),userId:u.id,name:u.name,text:textValue,created:now()}].slice(-100);
  });}
  function exchange(amount,token){return commit('兑换钻石',d=>{const u=user(d,true);if(u.orders.some(x=>x.id===token))return;if(!Number.isSafeInteger(amount)||amount<1||amount>1000000)throw Error('兑换数量须为 1–1000000 的整数。');consume(d,u,'coins',amount,'兑换扣除',token);entry(d,u,'diamonds',amount,'兑换入账',token);u.orders.unshift({id:token,type:'exchange',name:'演示币兑换钻石',quantity:amount,total:amount,currency:'演示币',created:now(),status:'已完成'});});}
  function recharge(planId,channelId){return commit('生成充值演示单',d=>{
    const u=user(d,true),p=item(d,'rechargePlans',planId),c=item(d,'channels',channelId);
    if(!active(p)||!active(c))throw Error('所选档位或通道已停用，请重新选择。');
    if(p.amount<c.min||p.amount>c.max)throw Error('当前档位超出所选通道的金额范围。');
    const key=id('HRC');d.tables.rechargeOrders.unshift({id:key,user:u.name,userId:u.id,channel:c.name,amount:p.amount,coins:p.coins+p.bonus,created:now(),status:'待支付',reconciliation:'待核对',source:'h5'});
    u.orders.unshift({id:key,type:'recharge',name:p.name,total:p.amount,coins:p.coins+p.bonus,currency:'演示分',created:now(),status:'待支付'});return key;
  });}
  function settleRecharge(key,outcome){return commit('模拟充值结果',d=>{const u=user(d,true),r=item(d,'rechargeOrders',key),o=u.orders.find(v=>v.id===key);if(!o||r.userId!==u.id)throw Error('订单不属于当前用户。');if(r.status!=='待支付')throw Error('订单已经处理，不会重复入账。');if(!['success','fail','cancel'].includes(outcome))throw Error('无效结果。');r.status=outcome==='success'?'已成功':outcome==='fail'?'异常':'已关闭';o.status=r.status;if(outcome==='success'){entry(d,u,'coins',r.coins,'模拟充值',key);notify(u,'模拟订单 '+key+' 已到账 '+r.coins+' 演示币。无真实付款。');}return r.status;});}
  function paid(room,minutes,expectedPrice,token){return commit('购买观看时段',d=>{const u=user(d,true);if(u.orders.some(o=>o.id===token))return;live(d,room);const c=d.settings.monetization;if(!c.paid)throw Error('付费房入口已关闭。');if(c.minute!==expectedPrice)throw Error('价格已变化，请重新确认。');if(![1,5,10].includes(minutes))throw Error('请选择支持的时长。');const total=c.minute*minutes;consume(d,u,'diamonds',total,'付费观看',token);u.paidUntil[room]=Math.max(Date.now(),u.paidUntil[room]||0)+minutes*60000;u.orders.unshift({id:token,type:'paid',name:'付费观看 '+minutes+' 分钟',room,total,currency:'演示钻石',created:now(),status:'已完成'});d.tables.paidOrders.unshift({id:token,user:u.name,userId:u.id,roomId:room,minutes,price:c.minute,total,created:now(),status:'已完成',source:'h5'});});}
  function refund(key,reason){return commit('申请扣费复核',d=>{const u=user(d,true),r=item(d,'paidOrders',key);if(r.userId!==u.id||r.status!=='已完成')throw Error('该订单不能重复申请复核。');if(reason.trim().length<5)throw Error('请至少填写 5 字的问题说明。');r.status='退款待复核';r.lastReason=reason.trim();notify(u,'订单 '+key+' 已提交退款复核，目前没有返还钻石。');});}
  function report(target,kind,reason){return commit('举报提交',d=>{const u=user(d,true);if(reason.trim().length<5||reason.length>300)throw Error('举报说明须为 5–300 字。');if(d.tables.reports.some(r=>r.userId===u.id&&r.target===target&&r.status!=='已结案'))throw Error('相同对象的举报正在处理中，请勿重复提交。');const key=id('HRP');d.tables.reports.unshift({id:key,target,kind,risk:'中',reason:reason.trim(),evidence:'H5 本地演示提交',created:now(),status:'待处理',userId:u.id,source:'h5'});notify(u,'举报 '+key+' 已进入本地审核队列。');return key;});}
  function support(type,title,body){return commit('客服工单',d=>{const u=user(d);if(!u)throw Error('请先登录演示账号。');if(title.trim().length<2||body.trim().length<5||body.length>500)throw Error('请填写至少 2 字标题与 5–500 字的问题描述。');const key=id('HCS');d.tables.support.unshift({id:key,user:u.name,userId:u.id,type,name:title.trim(),body:body.trim(),owner:'未分配',created:now(),status:'待处理',source:'h5'});u.messages.support.push({id:id('M'),from:'me',text:body.trim(),created:now(),read:true});notify(u,'客服工单 '+key+' 已提交，可在“帮助与反馈”查看进度。');return key;});}
  function sign(){return commit('每日签到',d=>{const u=user(d,true),today=day();if(u.signDays.includes(today))throw Error('今天已经签到，不会重复发放。');u.signDays.push(today);const added=window.Engagement.addGrowth(d,'user',u.id,'每日签到',d.settings.growthRules.userSign,'sign:'+today);return '签到成功，成长值 +'+added+'（不增加现金或余额）';});}
  function taskProgress(task,u=user()){if(!u)return 0;if(task.type==='观看直播')return Math.floor((u.watch[day()]||0)/60);if(task.type==='关注主播')return u.following.length;if(task.type==='连续签到'){let n=0,t=new Date();for(let i=0;i<366;i++){if(!u.signDays.includes(business(t).slice(0,10)))break;n++;t.setUTCDate(t.getUTCDate()-1);}return n;}return 0;}
  function claim(taskId){return commit('领取演示任务奖励',d=>{const u=user(d,true),t=item(d,'tasks',taskId),key=day()+':'+taskId;if(!active(t))throw Error('任务已停用。');if(u.claims.includes(key))throw Error('今日已领取，不可重复领取。');if(taskProgress(t,u)<t.threshold)throw Error('尚未完成任务条件。');u.claims.push(key);if(t.reward>0)entry(d,u,'coins',t.reward,'任务奖励',key);return '领取成功，+'+t.reward+' 演示币';});}
  function unlocked(room,expected,token){return commit('解锁主播私聊',d=>{const u=user(d,true);window.Engagement.gate(d,u,'dmEnabled');live(d,room);if(u.unlocked.includes(room))throw Error('已经解锁，不重复扣费。');if(d.settings.monetization.unlock!==expected)throw Error('解锁价格已变化，请重新确认。');consume(d,u,'diamonds',expected,'私聊解锁',token);u.unlocked.push(room);u.orders.unshift({id:token,type:'unlock',room,name:'解锁主播私聊',total:expected,currency:'演示钻石',created:now(),status:'已完成'});});}
  function sendDM(key,text){return commit('本地消息',d=>{
    const supportChat=key==='support',u=user(d,!supportChat);if(!u)throw Error('请先登录演示账号。');
    if(!text.trim()||text.length>300)throw Error('消息须为 1–300 字。');
    if(!supportChat){
      const l=window.Engagement.gate(d,u,key==='voice'?'chatEnabled':'dmEnabled');
      if(key!=='voice'){
        const h=d.tables.hosts.find(h=>h.id===key),r=d.tables.lives.find(r=>r.hostId===key);
        if(!h||h.status!=='正常'||!r||!u.unlocked.includes(r.id))throw Error('请先独立解锁该主播私聊，且主播须可用。');
        const date=window.Engagement.day(d),used=u.dmCounts[date]||0;
        if(used>=l.dmDaily)throw Error('已达到本等级每日私聊消息上限 '+l.dmDaily+' 条。');
        u.dmCounts[date]=used+1;
      }
    }
    u.messages[key]=[...(u.messages[key]||[]),{id:id('M'),from:'me',text:text.trim(),created:now(),read:true}].slice(-100);
  });}
  async function hash(password,salt){if(!crypto.subtle)throw Error('当前浏览器不支持本地注册所需的密码摘要，请使用演示账号登录。');const bytes=new TextEncoder().encode(salt+':'+password);return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');}
  async function login(account,password){let uid;if(account==='demo_visitor'&&password==='Demo123456')uid='U_DEMO';else{const c=db.h5.credentials[account];if(!c||await hash(password,c.salt)!==c.digest)throw Error('账号或密码不正确。');uid=c.uid;}return commit('演示登录',d=>{if(!d.h5.users[uid])throw Error('本地账号已不存在。');if(d.tables.users.find(r=>r.id===uid)?.status==='已封禁')throw Error('账号已受限，请在后台解除后再登录。');d.h5.activeUserId=uid;});}
  async function register(account,name,password,repeat){if(!/^[A-Za-z][A-Za-z0-9_]{3,19}$/.test(account))throw Error('账号须为字母开头的 4–20 位字母、数字或下划线。');if(name.trim().length<2||name.trim().length>16)throw Error('昵称须为 2–16 字。');if(password.length<8||password.length>64||password!==repeat)throw Error('密码须为 8–64 位，且两次输入一致。');const salt=id('salt'),digest=await hash(password,salt);return commit('创建本机演示账号',d=>{if(account==='demo_visitor'||d.h5.credentials[account])throw Error('账号已存在。');if(!d.settings.general.registration)throw Error('注册已被运营关闭。');const uid=id('HU');d.h5.credentials[account]={uid,salt,digest};d.h5.users[uid]=makeUser(d,uid,name.trim(),account);d.h5.activeUserId=uid;return uid;});}
  window.addEventListener('storage',e=>{if(e.key!==KEY)return;const r=raw();if(r){db=hydrate(r);window.dispatchEvent(new CustomEvent('zhibo:state'));}});
  window.addEventListener('message',e=>{const frame=document.getElementById('suite-admin-frame');if(e.source!==frame?.contentWindow||e.data?.type!=='zhibo-shared:state'||!valid(e.data.db))return;if(e.data.db.revision>=db.revision){const reset=!e.data.db.h5;db=hydrate(clone(e.data.db));window.dispatchEvent(new CustomEvent('zhibo:state'));if(reset)broadcast();}});
  Z.store={KEY,hydrate,clone,id,now,day,business,commit,user,rows,config,active,follow,visit,gift,chat,exchange,recharge,settleRecharge,paid,refund,report,support,sign,claim,taskProgress,unlocked,sendDM,login,register,entry,notify,get db(){return db;},get warning(){return warning;},broadcast};
})();
