/* Small shared view helpers; no framework or network dependency. */
'use strict';
(() => {
  const Z=window.ZH;
  Z.esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  Z.num=n=>Number(n||0).toLocaleString('zh-CN');
  Z.time=v=>{try{return new Intl.DateTimeFormat('zh-CN',{timeZone:Z.store.config('general').timezone||'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(v));}catch{return '—';}};
  Z.icon=(name,size=22)=>{const p={live:'<rect x="3" y="4" width="18" height="14" rx="4"/><path d="m10 8 5 3-5 3zM8 21h8"/>',game:'<path d="M7 7h10c3 0 5 10 3 11s-4-3-4-3H8s-2 4-4 3S4 7 7 7Z"/><path d="M6 10v4m-2-2h4m7-1h.01m3 3h.01"/>',message:'<path d="M20 15c0 3-5 5-9 4l-6 2v-4C0 13 3 4 12 4c7 0 10 6 8 11Z"/><path d="M8 10h8m-8 4h5"/>',wallet:'<path d="M20 8V4H5a3 3 0 0 0 0 6h16v10H5a3 3 0 0 1-3-3V7"/><path d="M21 12h-6v5h6"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',rank:'<path d="M8 3h8v8a4 4 0 0 1-8 0Zm0 2H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4M12 15v5m-5 1h10"/>',back:'<path d="m15 4-8 8 8 8"/>',arrow:'<path d="m9 5 7 7-7 7"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',heart:'<path d="M12 21C-5 10 7-3 12 6c5-9 17 4 0 15Z"/>',gift:'<path d="M4 11v10h16V11M2 7h20v5H2zm10 0v14m0-14S3 8 5 3s7 4 7 4 9 1 7-4-7 4-7 4Z"/>',bell:'<path d="M4 18h16l-2-4V9a6 6 0 0 0-12 0v5zm6 4h4"/>',share:'<path d="M12 16V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2"/>',mic:'<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8"/>',check:'<path d="m4 12 5 5L20 5"/>',star:'<path d="m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z"/>',setting:'<path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',play:'<path d="m8 3 12 9-12 9z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',shield:'<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Z"/><path d="m8 11 3 3 5-6"/>',file:'<path d="M14 2H5v20h14V7zM14 2v6h5M8 13h8M8 17h6"/>',video:'<rect x="2" y="5" width="13" height="14" rx="3"/><path d="m15 10 7-4v12l-7-4"/>',refresh:'<path d="M20 8a8 8 0 1 0 0 8m0-14v6h-6"/>',logout:'<path d="M10 3H3v18h7m4-16 7 7-7 7m-7-7h14"/>',headphone:'<path d="M3 14v-2a9 9 0 0 1 18 0v2M3 12h4v9H3zm14 0h4v9h-4"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>'};return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p[name]||p.live}</svg>`;};
  Z.button=(label,action,args={},cls='',disabled=false)=>`<button type="button" class="${cls}" data-hact="${action}" data-hargs="${Z.esc(JSON.stringify(args))}" ${disabled?'disabled':''}>${label}</button>`;
  Z.goto=(label,route,cls='')=>Z.button(label,'go',{route},cls);
  Z.tag=(text,cls='')=>`<span class="h-tag ${cls}">${Z.esc(text)}</span>`;
  Z.empty=(title,body,cta='去发现直播',route='/front/live')=>`<div class="h-empty">${Z.icon('sun',36)}<h3>${Z.esc(title)}</h3><p>${Z.esc(body)}</p>${cta?(route==='/front/live'?Z.button(cta,'discover',{},'h-primary'):Z.goto(cta,route,'h-primary')):''}</div>`;
  Z.row=(icon,title,sub,action,args={},right='')=>Z.button(`<span class="h-row-icon">${Z.icon(icon)}</span><span class="h-row-content"><b>${Z.esc(title)}</b>${sub?'<small>'+Z.esc(sub)+'</small>':''}</span>${right||Z.icon('arrow',16)}`,action,args,'h-row');
  Z.header=(title,right='')=>`<header class="h-page-head">${Z.button(Z.icon('back'),'back',{},'h-icon-btn')}<h2>${Z.esc(title)}</h2><span>${right}</span></header>`;
  Z.field=(name,label,type='text',value='',options='')=>`<label class="h-field"><span>${Z.esc(label)}</span><input name="${name}" type="${type}" value="${Z.esc(value)}" ${options}></label>`;
  Z.textarea=(name,label,placeholder='',max=300)=>`<label class="h-field"><span>${Z.esc(label)}</span><textarea name="${name}" rows="4" maxlength="${max}" placeholder="${Z.esc(placeholder)}" required></textarea></label>`;
  Z.form=(name,body,args={})=>`<form data-hform="${name}" data-hargs="${Z.esc(JSON.stringify(args))}">${body}<p class="h-form-error" role="alert"></p></form>`;
  Z.submit=label=>`<button class="h-primary h-full" type="submit">${label}</button>`;
  Z.note=text=>`<p class="h-note">${Z.esc(text)}</p>`;
  Z.image='./assets/host.png';Z.sample='./assets/demo-clip.mp4';
  Z.meta={
    live:['直播发现','保留频道、快捷入口、公告、活动卡与双列直播布局；搜索、筛选、关注、推荐和已结束状态均可操作。','lives'],
    search:['搜索主播与直播','搜索名称、直播标题、地区；保留最近搜索，支持无结果状态和删除历史。','lives'],
    room:['视频直播间','关注、公屏、礼物、贡献榜、分享、举报、连麦申请、断流演示与离场；礼物扣费进入共享账本。','roomSettings'],
    paid:['付费直播间','试看计时、按分钟预付与到期拦截；购买前明示价格，不自动续费，支持提交扣费复核。','monetization'],
    profile:['主播主页','资料、关注、开播提醒、作品、礼物墙和私聊；状态由运营后台决定。','hosts'],
    ranking:['人气与贡献榜','人气是演示在线数据；贡献榜按本地送礼记录与周期汇总，不伪装成真实全网排名。','giftRecords'],
    activity:['活动与每日任务','签到、报名、任务进度与领取状态；任务按后台阈值校验并防止每日重复领取。','activities'],
    game:['游戏与扩展入口','保留原版彩票入口，新增可操作的本地记忆翻牌；第三方维护、停用状态有明确反馈。','games'],
    chatrooms:['聊天室','房间分类、语音席位和上下麦演示；不索取麦克风权限，不采集声音。','roomSettings'],
    voice:['语音聊天室','申请、取消、模拟同意上麦、静音与下麦；展示明确的本地状态。','roomSettings'],
    shorts:['主播作品','本地无声样片真实播放/暂停，支持收藏、点赞、评论和举报；未接入真实视频分发。','videos'],
    messages:['消息中心','会话、未读标记、系统通知、主播私聊和客服入口；演示回复有明显标识。','notifications'],
    conversation:['会话详情','本地文本会话、阅读状态和演示回复；不向真人发送消息。','support'],
    recharge:['充值演示','档位、通道与金额限制读取后台；模拟成功、失败、取消三条结果路径，终态不重复入账。','rechargeOrders'],
    wallet:['我的钱包','区分演示币与钻石；兑换双边记账，收支筛选，余额不足与输入校验。','ledger'],
    orders:['订单与消费记录','查看充值、礼物、兑换和付费房订单快照；异常付费房可提交复核。','paidOrders'],
    me:['个人中心','演示登录、注册、资料编辑、关注、历史、收藏、等级、钱包、开播申请与设置。','users'],
    settings:['账号与偏好设置','偏好持久化、资料、协议说明、退出登录与确认重置；不会收集真实证件信息。','general'],
    service:['帮助与反馈','常见问题、问题提交、工单查询；工单进入新后台并可查看处理结论。','support'],
    creator:['主播中心','提交本地认证演示、显示审核状态；通过后进入开播准备，并同步演示直播状态。','verifications'],
    history:['观看记录','最近观看、进入房间、清除记录与已结束内容提示。','lives'],
    following:['我的关注','关注主播列表、取消关注、开播提醒与空状态。','hosts'],
    giftwall:['礼物墙','读取本地送礼记录，区分已点亮与未点亮，礼物名称和价格来自后台。','giftRecords'],
    favorites:['我的收藏','保存喜欢的作品，并可返回作品播放页或移除收藏。','videos'],
    level:['等级与权益','显示成长值、后台等级门槛与权益文案；签到增加成长，等级本身不额外收费。','levels']
  };
})();
