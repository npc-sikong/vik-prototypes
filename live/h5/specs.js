/* The user-facing change specification is bundled with both offline and deployed previews. */
'use strict';
(() => {
  const Z=window.ZH;
  const rules=`## 本次范围与依据

V2.2 在 V2.1 完整原型上补充用户端 H5；V2.3 继续补齐等级权限与连线 PK，保留粉色视觉与原有五项底部导航：直播、游戏、消息、充值、我的。新增界面为可操作原型方案，不宣称来自原应用实机核验。顶部始终保留 H5 用户端、运营后台、产品说明。

原版彩票直播间与彩票聊天室、相关配置和原版账本完整保留，仍使用独立模拟额度。新 H5 数据不与原版专项余额混用。

## 页面与交互

${Object.entries(Z.meta).map(([id,m],k)=>`### ${k+1}. ${m[0]}

页面：\`#/front/${id}\`。对应后台：\`#/admin-v2/${m[2]}\`。

${m[1]}
`).join('\n')}
## 跨端共享范围

新 H5 与新后台使用同一浏览器本地数据键 zhibo-admin-prototype-v2，通过保存与 iframe 消息同步。已读取房间状态、主播封禁、用户限制、频道、礼物、互动开关、付费价格、充值档位与通道、有效期内的公告/活动、任务、已上架短视频、等级门槛、维护/注册开关。H5 生成的充值、送礼、付费房、收支、举报、客服、认证和开播记录有 source=h5 标记。

H5 待处理工单、举报和认证的处理状态可回读。历史订单标题和价格为下单快照。H5 用户的演示币与钻石分开记账；后台用户列表余额列为演示币，不把两种币混加。后台统计仍含原型初始示例数据，不等于真实经营报告。

管理员跨域独立部署、实际服务端接口、消息推送与真实多用户同步未实现。本地存储受限时退回当前页面内存，并给出提示；刷新不保证保留。浏览器本地数据和前端权限不是安全边界，不承诺生产级并发事务。

## 演示账户和记录

初始演示账号 demo_visitor / Demo123456，默认处于登录状态。每个本机新演示账户拥有独立的 1000 演示币、1000 演示钻石开场额度，并生成开场流水；额度无现金价值。注册不需要手机号，校验账号、昵称、密码确认和说明勾选，密码仅保存加盐摘要。不得使用真实密码；无服务端鉴权或密码找回。

退出保留账号记录，登录恢复对应账户；重置 H5 需输入“重置H5”，清除全部本机 H5 用户和关联数据后恢复内置体验账户，不删除后台原始配置。后台“重置演示数据”会重置共享新 H5 和后台，原版彩票专项不受影响。

## 金额与状态规则

1. 充值选择后台启用的档位与沙箱通道。创建时校验金额范围，生成待支付订单；用户主动选择模拟成功、模拟失败或取消。仅“模拟成功”入账一次，异常或已关闭不会加币，终态不重复处理。不存在真实收款。
2. 演示币与演示钻石按 1:1 兑换。数量为 1–1000000 的整数，确认后同时记录扣币和加钻两条流水；余额不得为负。
3. 礼物单价读取后台，数量为 1–99 整数。费用=下单确认时单价×数量。二次确认提交时重新校验房间状态、礼物开关、上下架、价格快照和余额；发现配置变化时拒绝旧价格，不偷偷换价。
4. 付费房采用本次原型明确的“按分钟预付”方案，不是持续自动扣费。试看按前台可见停留秒数累计；购买提供 1/5/10 分钟，按后台价格二次确认后扣除钻石。已购时段按自然时间计，离开后仍会到期；不自动续费。订单可申请退款复核，提交本身不返还余额。实际退款打款及服务端退款流程未实现。
5. 私聊解锁按后台单价一次性扣除演示钻石，对同一主播房间不重复解锁；私聊内容只是本机文本，不联系真人。
6. 签到按平台时区每日一次，按成长规则发放成长值（新装默认 10）而不加余额。观看任务按正常房间、页面可见、有效观看时的停留秒数累计；观看阈值单位是分钟。任务奖励为演示币，本版每任务每天最多领取一次，即使后台配置更高领取次数也不增加；此限制在页面明确告知。活动报名只登记本地状态，不将宣传语或预算直接当作可领取奖励。
7. 成长分为用户与主播两个账本。用户来源含签到、成功送礼、有效观看及首次关注；主播来源含收礼、有效开播及首次关注者。权限在提交时执行，进度、来源、限额和回退规则见 V2.3 等级权限章节。成长等级不等于付费 VIP。

## 内容、状态与异常

公屏校验空内容、字数上限、发言间隔、外链拦截、受限词、用户禁言和房间开关。关注、搜索、空列表、已结束房间、下架作品、维护入口、系统维护、余额不足与错误表单均有对应状态。

直播、语音使用原型示意图与麦位状态，不请求摄像头/麦克风，不是真实媒体流。短视频使用自带的 8 秒无声原型样片，可真实播放、暂停和拖动；不能当作实际主播视频。播放偏好不改变静态直播素材的真实画质。

观众上麦、双主播连线和 PK 已使用共享本地记录，支持申请、取消、模拟应答、计分、断线恢复与结束；真实媒体仍未接入。记忆翻牌与答题在本地可完成，无投注、无现金奖励。原版彩票仍是旧方案演示，不开放真实投注或游戏入口。

消息有会话与未读状态，主动触发的回复标为“演示回复”。客服提交生成工单、举报生成审核记录、主播申请生成认证队列。认证只使用声明式演示材料，不收集真实证件；通过后可进入本地开播准备与结束流程。真实审核能力、自动到期解禁和后台队列调度未实现。

## 验收关注

三入口切换不丢失页面；新 H5 刷新保留本地数据；H5 配置和后台记录联动；价格变化不沿用旧确认；模拟交易只入账一次；余额等于本用户本币种流水累计；取消不扣费；输入文本转义；多账号彼此独立；原版彩票仍可进入；离开房间不继续累计试看或有效观看；手机宽度 320/375/390/430 和桌面 1440 均能操作。

## 不包含

真实直播/CDN、音视频连麦、真实支付或提现、外部博彩/游戏、正式身份核验、生产级登录与权限、实时消息、真实分成结算、跨设备账号、真实推送和完整后端接口。GitHub 未在本次本地交付中更新。上线需将 site 目录内容合并到仓库站点根目录，先审查现有改动，不强制覆盖。
`;
  Z.specMarkdown='# zhibo H5 用户端交互说明 V2.3\n\n'+rules;
  function download(){const text=(Z.engagementSpec||'')+'\n\n---\n\n'+Z.specMarkdown+'\n\n---\n\n'+(window.ZhiboSuiteInfo?.markdown||''),blob=new Blob([text],{type:'text/markdown;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='zhibo_完整产品说明_V2.3.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  Z.enhanceDocs=()=>{
    const page=document.querySelector('.docs-page');if(!page||document.getElementById('h5-v22-spec'))return;
    const block=document.createElement('section');block.id='h5-v22-spec';block.className='suite-docs-addition';
    block.innerHTML=`<div class="suite-doc-head"><div><span class="suite-doc-label">当前交付 / H5 V2.3</span><h2>H5 页面内容与交互补充</h2><p>${Object.keys(Z.meta).length} 个用户端页面类别，保留原版彩票专项与 48 页运营后台。新增 H5 与后台共享部分本地数据，未连接真实服务。</p></div><button class="primary" id="h5-spec-download">下载 V2.3 完整说明</button></div><div class="suite-scope-note">阅读顺序：本次 V2.3 等级与 PK 专章优先；本 H5 汇总其次；下方 V2 后台和原版 20 模块说明作为历史基线保留。彩票专项使用独立旧账本，不与新 H5 余额混用。</div><details open><summary>查看 ${Object.keys(Z.meta).length} 个 H5 页面与验收范围</summary><label class="suite-doc-search">搜索 H5 页面<input id="h5-spec-search" type="search" placeholder="直播间、钱包、客服、签到…" aria-label="搜索H5说明"></label><div class="suite-doc-grid">${Object.entries(Z.meta).map(([id,m])=>`<article class="suite-doc-card" data-h5spec="${Z.esc(m.join(' '))}"><div class="suite-doc-card-head"><span>H5 V2.3 · ${Z.esc(id)}</span><b>${Z.esc(m[0])}</b></div><p>${Z.esc(m[1])}</p><div class="doc-links"><button data-h5-open="/front/${id}">打开用户端 →</button><button data-h5-open="/admin-v2/${m[2]}">对应后台 →</button></div></article>`).join('')}</div><p id="h5-spec-empty" hidden>没有匹配的 H5 模块。</p></details>`;
    page.querySelector('header')?.insertAdjacentElement('afterend',block);
    block.querySelector('#h5-spec-download').onclick=download;
    block.querySelectorAll('[data-h5-open]').forEach(btn=>btn.onclick=()=>{location.hash=btn.dataset.h5Open;});
    block.querySelector('#h5-spec-search').oninput=event=>{const q=event.target.value.trim().toLowerCase();let count=0;block.querySelectorAll('[data-h5spec]').forEach(card=>{card.hidden=!card.dataset.h5spec.toLowerCase().includes(q);if(!card.hidden)count++;});block.querySelector('#h5-spec-empty').hidden=count>0;};
  };
})();
