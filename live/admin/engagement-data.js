/* V2.3 schema: editable prototype defaults, never production entitlements. */
'use strict';
(() => {
  const C = window.AdminCatalog;
  const f=(key,label,type='text',extra={})=>({key,label,type,required:true,...extra});
  const num=(key,label,min=0,max=100000000)=>f(key,label,'number',{min,max,step:1});
  const bool=(key,label)=>f(key,label,'checkbox');
  const select=(key,label,options)=>f(key,label,'select',{options});
  const note=(key,label)=>f(key,label,'textarea',{wide:true});
  const st=()=>select('status','状态',['已启用','已停用']);
  const fields=[f('name','等级名称'),num('sort','等级序号',0,99),num('threshold','累计成长值门槛'),f('badgeIcon','等级标识 / 字符'),note('benefits','对用户展示的权益说明'),st()];
  const rights=[bool('chatEnabled','允许公屏发言'),num('chatInterval','等级发言间隔 / 秒',1,60),num('chatLength','等级消息字数上限',10,300),bool('giftEnabled','允许赠送礼物'),num('giftMax','单笔礼物上限 / 演示钻石',1,1000000),bool('pkSupport','允许在 PK 中送礼支持'),bool('dmEnabled','允许主播私聊'),num('dmDaily','每日私聊消息上限',0,1000),bool('audioMic','允许申请语音连麦'),bool('videoMic','允许申请视频连麦'),num('followMax','最多关注主播数',1,10000),bool('badgeVisible','展示等级徽章'),bool('entryEffect','展示进场提示')];
  const userRows=[
    ['UL0','新朋友',0,0,'🌱','基础浏览、关注、公屏与送礼；连麦和私聊需升级。',5,60,1000,false,0,false,false,50,false],
    ['UL1','活跃玩家',1,100,'✨','语音连麦、主播私聊；私聊仍需独立解锁。',3,100,5000,true,20,true,false,100,false],
    ['UL2','闪耀玩家',2,1000,'💎','视频连麦、更高送礼限额及进场提示。',2,150,20000,true,50,true,true,300,true],
    ['UL3','璀璨玩家',3,5000,'👑','提升关注及私聊上限；保留所有安全限制。',1,200,100000,true,100,true,true,1000,true],
    ['UL4','荣耀玩家',4,20000,'🌟','完整互动额度；等级不免除禁言、封禁或付费。',1,300,1000000,true,200,true,true,3000,true]
  ].map(([id,name,sort,threshold,badgeIcon,benefits,chatInterval,chatLength,giftMax,dmEnabled,dmDaily,audioMic,videoMic,followMax,entryEffect])=>({id,name,sort,threshold,badgeIcon,benefits,chatInterval,chatLength,giftMax,dmEnabled,dmDaily,audioMic,videoMic,followMax,entryEffect,chatEnabled:true,giftEnabled:true,pkSupport:true,badgeVisible:true,status:'已启用'}));
  C.modules.levels={id:'levels',title:'用户等级设置',group:'用户管理',description:'配置累计成长门槛、标识与可执行权限；不是付费 VIP。保存前检查影响，原型按新配置即时重算。',fields:[...fields,...rights],rows:userRows,actions:['edit','toggle'],create:true,columns:['id','name','sort','threshold','badgeIcon','status']};
  C.modules.hostLevels={id:'hostLevels',title:'主播等级设置',group:'主播与公会',description:'主播成长独立计算；配置开播、主播连线、PK 及麦位权限。等级不改动分成合同、钱包或历史结算。',fields:[...fields,bool('canLive','允许开播'),bool('hostLink','允许主播连线'),bool('canPK','允许发起或接受 PK'),bool('videoLink','允许视频连线'),num('seats','观众连麦位上限',1,12)],rows:[
    {id:'HL0',name:'新秀主播',sort:0,threshold:0,badgeIcon:'🌱',benefits:'可开播和主播语音连线，观众麦位 2 个。',status:'已启用',canLive:true,hostLink:true,canPK:false,videoLink:false,seats:2},
    {id:'HL1',name:'成长主播',sort:1,threshold:500,badgeIcon:'⭐',benefits:'可视频连线与 PK，观众麦位 4 个。',status:'已启用',canLive:true,hostLink:true,canPK:true,videoLink:true,seats:4},
    {id:'HL2',name:'人气主播',sort:2,threshold:2000,badgeIcon:'💫',benefits:'观众麦位 6 个；分成继续按独立配置执行。',status:'已启用',canLive:true,hostLink:true,canPK:true,videoLink:true,seats:6},
    {id:'HL3',name:'明星主播',sort:3,threshold:10000,badgeIcon:'🏆',benefits:'观众麦位 8 个；仍受房间总上限与审核约束。',status:'已启用',canLive:true,hostLink:true,canPK:true,videoLink:true,seats:8}
  ],actions:['edit','toggle'],create:true,columns:['id','name','threshold','seats','canPK','status']};
  C.settings.growthRules={id:'growthRules',title:'成长值与升级规则',group:'用户管理',description:'本次配置只影响新发生的事件；不重新发放旧事件。升级可跨级，回退或配置变化可以降级。',fields:[num('userSign','用户每日签到成长',0,1000),num('userGift','用户每消耗 1 钻石成长',0,100),num('userWatch','用户每有效观看分钟成长',0,100),num('userWatchCap','用户每日观看成长上限',0,100000),num('userFollow','首次关注一位主播的成长',0,1000),num('hostGift','主播每收到 1 钻石成长',0,100),num('hostMinute','主播每有效开播分钟成长',0,100),num('hostMinuteCap','主播每日开播成长上限',0,100000),num('hostFollower','主播每新增一位首次关注者成长',0,1000)],values:{userSign:10,userGift:1,userWatch:1,userWatchCap:60,userFollow:5,hostGift:1,hostMinute:2,hostMinuteCap:240,hostFollower:5}};
  C.settings.linkRules={id:'linkRules',title:'连线与麦位规则',group:'直播管理',description:'区分观众上麦和主播连线；邀请必须对方同意。主播连线和观众麦位在同一房间互斥；不调用真实设备。',fields:[bool('audio','允许语音连线'),bool('video','允许视频连线'),num('inviteTimeout','连线邀请有效期 / 秒',5,120),num('reconnectGrace','断线恢复宽限 / 秒',5,120)],values:{audio:true,video:true,inviteTimeout:30,reconnectGrace:15}};
  C.settings.pkRules={id:'pkRules',title:'PK 赛制与计分',group:'直播管理',description:'仅双主播 1v1 演示；先连线再邀请 PK。每场锁定规则快照，计分仅由成功扣除演示钻石的本场礼物产生。',fields:[num('duration','PK 正式时长 / 秒',30,1800),num('prepare','准备倒计时 / 秒',0,30),num('inviteTimeout','PK 邀请有效期 / 秒',5,120),num('cooldown','两次 PK 间冷却 / 秒',0,300),num('scorePerDiamond','每演示钻石计分',1,100),select('giftScope','计分礼物范围',['全部上架礼物','指定礼物']),f('giftIds','指定礼物 ID / 逗号分隔','text',{required:false,help:'选择指定礼物时必填，例如 G001,G002；不修改单价。'})],values:{duration:300,prepare:5,inviteTimeout:30,cooldown:10,scorePerDiamond:1,giftScope:'全部上架礼物',giftIds:''}};
  const logs=(id,title,group,description,fields,actions=[],columns)=>C.modules[id]={id,title,group,description,fields,rows:[],actions,create:false,columns};
  logs('growthLedger','成长值流水','用户管理','按对象、来源和时间检索。回退产生独立反向记录，不修改原始事件；不产生余额变化。',[
    select('kind','对象类型',['user','host']),f('target','对象 ID'),f('name','对象名称'),f('event','成长来源'),num('delta','变动成长',-100000000,100000000),num('balance','事件后成长值'),f('reference','来源唯一键'),f('created','时间','datetime-local'),f('status','记录状态'),note('reason','原因 / 规则快照')
  ],['reverseGrowth'],['id','kind','name','event','delta','balance','created','status']);
  logs('links','连线与麦位记录','直播管理','查看邀请、应答、断线恢复和结束记录；仅允许有原因的强制结束。正常同意或拒绝在 H5 主播视角操作。',[
    f('kind','连线类型'),f('left','发起房间'),f('right','对方房间 / 用户'),f('mode','媒体模式'),f('created','发起时间','datetime-local'),f('status','连线状态'),note('summary','处理摘要')
  ],['endLink'],['id','kind','left','right','mode','created','status']);
  logs('pkMatches','PK 对局与结果','直播管理','查看本场规则、礼物贡献、比分及结果；禁止编辑分数或手动指定胜方。强制终止只作废，不倒改礼物订单。',[
    f('left','左方房间'),f('right','右方房间'),f('created','创建时间','datetime-local'),f('status','对局状态'),num('scoreA','左方分数'),num('scoreB','右方分数'),f('winner','比赛结果'),num('ruleVersion','规则版本'),note('summary','规则快照 / 处理说明')
  ],['voidPK'],['id','left','right','scoreA','scoreB','status','winner']);
  for(const [id,options] of Object.entries({growthLedger:['基线','已入账','已回退','反向记录'],links:['待回应','已连线','重连中','已结束','已拒绝','已取消','已超时'],pkMatches:['待回应','准备中','进行中','已结束','已作废','已拒绝','已取消','已超时']})){const f=C.modules[id].fields.find(f=>f.key==='status');f.options=options;f.type='select';}
  // Growth-derived labels are not manually editable host/user facts.
  C.modules.hosts.fields=C.modules.hosts.fields.map(x=>x.key==='level'?{...x,type:'text',derived:true,help:'根据主播成长与等级表计算，不可手动选择。'}:x);
  C.modules.users.fields=C.modules.users.fields.map(x=>x.key==='level'?{...x,type:'text',derived:true}:x);
  C.settings.roomSettings.fields=C.settings.roomSettings.fields.filter(x=>x.key!=='pkDuration');
  C.settings.roomSettings.description='公屏、观众连麦和 PK 总开关；PK 时长与计分改在“PK 赛制与计分”配置，避免重复来源。';
  C.userPermissionFields=rights;
  C.engagementPages=['hostLevels','growthRules','permissionMatrix','growthLedger','linkRules','pkRules','links','pkMatches'];
})();
