/* zhibo operations prototype. All people, orders and metrics below are fictional demo data. */
'use strict';
window.AdminCatalog = (() => {
  const f = (key, label, type = 'text', extra = {}) => ({key, label, type, required: true, ...extra});
  const opt = (key, label, values, extra = {}) => f(key, label, 'select', {options: values.split('|'), ...extra});
  const num = (key, label, min = 0, max = 100000000, extra = {}) => f(key, label, 'number', {min, max, step: 1, ...extra});
  const text = (key, label, extra = {}) => f(key, label, 'textarea', {wide: true, ...extra});
  const status = (values = '已上架|已下架') => opt('status', '状态', values);
  const time = (key, label) => f(key, label, 'datetime-local');
  const rate = (key, label) => num(key, label, 0, 100, {help: '示例比例，实际规则需在服务端确认。'});
  const url = (key, label) => f(key, label, 'url', {help: '仅记录演示地址，不访问外部系统；请勿填写密钥。'});
  const groups = ['工作台','直播管理','主播与公会','用户管理','礼物与付费','财务管理','内容与安全','运营中心','第三方入口','系统管理'];
  const modules = {};
  function add(id, title, group, description, fields, rows, actions = ['edit','toggle'], extra = {}) {
    modules[id] = {id,title,group,description,fields,rows: rows.map(r => Object.fromEntries(['id', ...fields.map(x => x.key)].map((k,i) => [k,r[i]]))), actions, create: true, ...extra};
  }
  add('lives','直播巡检','直播管理','查看当前房间、检查直播状态并执行推荐、警告或关播；画面与在线人数均为模拟。',[
    f('name','直播标题'),f('host','主播'),f('hostId','主播 ID'),opt('category','频道','才艺|音乐|聊天|游戏'),num('online','模拟在线'),status('直播中|已关闭'),f('recommended','推荐','checkbox'),text('notice','房间公告'),f('chat','允许公屏','checkbox'),f('gift','允许礼物','checkbox')
  ],[
    ['L1001','跟我谈会发财','小晴','H1001','聊天',1286,'直播中',true,'欢迎来到直播间，请文明互动。',true,true],
    ['L1002','今晚一起听歌','露露','H1002','音乐',862,'直播中',true,'每晚音乐时光，欢迎点歌。',true,true],
    ['L1003','倾国倾城','星语','H1003','才艺',496,'直播中',false,'请勿发布广告或个人联系方式。',true,true],
    ['L1004','舞台上的我们','小夏','H1004','才艺',0,'已关闭',false,'直播已结束，期待下次见面。',true,true]
  ],['inspect','edit','recommend','warn','closeLive'],{create:false,columns:['id','name','host','category','online','status','recommended']});
  add('sessions','开播记录','直播管理','查看每次开播的时长、峰值和断流情况；历史记录只读，不覆盖直播事实。',[
    f('roomId','房间 ID'),f('host','主播'),time('start','开播时间'),num('minutes','时长 / 分钟'),num('peak','峰值在线'),num('disconnects','断流次数'),status('直播中|已结束')
  ],[
    ['LS001','L1001','小晴','2026-09-21T12:00',86,1432,0,'直播中'],['LS002','L1002','露露','2026-09-21T11:30',116,968,1,'直播中'],['LS003','L1004','小夏','2026-09-20T20:00',123,1164,2,'已结束']
  ],[],{create:false});
  add('categories','频道与标签','直播管理','配置直播频道、展示排序和开播审核要求。',[
    f('name','频道名称'),num('sort','排序',1,999),f('review','开播需审核','checkbox'),f('description','频道说明'),status()
  ],[['C001','才艺',1,true,'唱跳、乐器与表演','已上架'],['C002','音乐',2,true,'音乐演唱与电台','已上架'],['C003','聊天',3,true,'日常聊天互动','已上架'],['C004','游戏',4,true,'合规游戏内容','已下架']]);
  add('hosts','主播档案','主播与公会','管理主播资料、公会归属和开播资格；封禁主播会同步关闭其本地模拟直播。',[
    f('name','主播昵称'),f('userId','用户 ID'),f('guild','所属公会'),opt('level','主播等级','新秀|成长|签约|明星'),rate('share','主播分成 %'),status('正常|已封禁'),f('city','地区'),text('note','运营备注',{required:false})
  ],[['H1001','小晴','U1001','星光公会','签约',50,'正常','成都','重点音乐主播'],['H1002','露露','U1002','独立主播','成长',50,'正常','上海',''],['H1003','星语','U1003','星光公会','新秀',50,'正常','杭州',''],['H1004','小夏','U1004','晨曦公会','签约',50,'正常','北京',''] ],['edit','banHost'],{create:false});
  add('verifications','主播认证审核','主播与公会','审核实名、成年声明和资质材料；只展示脱敏演示材料，不收集真实身份证件。',[
    f('name','申请人'),f('userId','用户 ID'),f('identity','证件 / 脱敏示例'),opt('adult','成年核验','待核验|已核验'),f('material','材料说明'),time('submitted','申请时间'),status('待审核|已通过|已驳回')
  ],[['V001','小晴','U1001','5101**********0021','已核验','演示材料：身份与真人一致','2026-09-21T09:20','待审核'],['V002','露露','U1002','3101**********0022','待核验','演示材料：需补充成年证明','2026-09-21T10:30','待审核'],['V003','星语','U1003','3301**********0031','已核验','演示材料已复核','2026-09-20T18:00','已通过'] ],['approve','reject'],{create:false});
  add('guilds','公会管理','主播与公会','管理公会联系人、入驻状态和示例结算周期；不预设实际合同条款。',[
    f('name','公会名称'),f('contact','联系人 / 脱敏'),num('hosts','示例主播数'),rate('share','公会分成 %'),opt('cycle','结算周期','周结|月结'),status('已启用|已停用'),text('note','备注',{required:false})
  ],[['GH001','星光公会','张* / 138****1001',2,10,'月结','已启用','模拟签约资料'],['GH002','晨曦公会','李* / 139****2002',1,10,'月结','已启用','']]);
  add('settlements','收益结算单','主播与公会','复核示例收益、扣减与应结金额；确认仅更新演示状态，不执行真实结算或打款。',[
    f('name','结算对象'),f('period','结算周期'),num('income','收益 / 演示分'),num('deduction','扣减 / 演示分'),num('net','应结 / 演示分'),status('待复核|已结算'),text('note','结算说明',{required:false})
  ],[['ST001','小晴','2026-09-01 ~ 2026-09-15',268000,8000,260000,'待复核','按示例账单人工复核'],['ST002','星光公会','2026-09-01 ~ 2026-09-15',58000,0,58000,'待复核','不与主播分成重复计入'],['ST003','露露','2026-08',168000,0,168000,'已结算','历史示例'] ],['settle'],{create:false});
  add('users','用户列表','用户管理','查看用户信息、等级和模拟余额；通过限制工单进行禁言或封禁，不直接改余额。',[
    f('name','用户昵称'),f('phone','联系方式 / 脱敏'),opt('level','用户等级','普通|VIP1|VIP2|VIP3'),num('balance','余额 / 演示币'),time('registered','注册时间'),status('正常|禁言中|已封禁'),text('note','客服备注',{required:false})
  ],[['U1001','小晴','138****1001','VIP2',2680,'2026-09-01T09:00','正常','主播账号'],['U1002','露露','139****1002','VIP1',1680,'2026-09-02T11:00','正常','主播账号'],['U1003','星语','137****1003','普通',320,'2026-09-03T11:00','正常','主播账号'],['U1004','小夏','136****1004','VIP1',980,'2026-09-04T11:00','正常','主播账号'],['U1005','远山来信','135****1005','VIP3',5880,'2026-09-10T14:00','正常',''],['U1006','微风','134****1006','普通',80,'2026-09-15T12:00','正常',''] ],['editUser','mute','banUser'],{create:false,columns:['id','name','phone','level','balance','status']});
  add('levels','等级与 VIP','用户管理','配置等级展示、成长阈值和权益文案；权益只作原型配置，不产生真实收费。',[
    f('name','等级名称'),num('threshold','累计成长值'),num('sort','等级顺序',1,99),text('benefits','权益说明'),status('已启用|已停用')
  ],[['LV001','VIP1',1000,1,'专属标识、进场提示','已启用'],['LV002','VIP2',5000,2,'专属标识、进场提示、礼物展示样式','已启用'],['LV003','VIP3',20000,3,'专属标识、进场提示、尊享资料卡','已启用']]);
  add('restrictions','禁言与封禁记录','用户管理','记录对象、类型、时长和原因；解除操作同步恢复用户。原型不运行后台到期任务，时长仅作配置展示。',[
    f('userId','用户 ID'),f('name','用户昵称'),opt('kind','限制类型','禁言|封禁'),f('duration','限制时长'),text('reason','处理原因'),time('created','处理时间'),status('生效中|已解除')
  ],[],['release'],{create:false});
  add('gifts','礼物商城','礼物与付费','配置名称、图标、演示钻石价格、展示特效、排序与上下架。',[
    f('name','礼物名称'),f('icon','展示图标'),num('price','单价 / 演示钻石',1,1000000),opt('effect','展示特效','普通|连击|全屏'),num('sort','排序',1,999),status()
  ],[['G001','爱情灵药','🧪',8,'普通',1,'已上架'],['G002','棉花糖','🍭',18,'连击',2,'已上架'],['G003','法拉利','🏎️',1314,'全屏',3,'已上架'],['G004','光年之恋','🚀',38888,'全屏',4,'已下架']]);
  add('giftRecords','礼物流水','礼物与付费','查看送礼对象、数量和消耗。历史价格为订单快照，不随商城配置变化。',[
    f('user','赠送用户'),f('host','收礼主播'),f('gift','礼物快照'),num('quantity','数量',1),num('cost','消耗 / 演示钻石'),time('created','赠送时间'),status('已完成')
  ],[['GE001','远山来信','小晴','法拉利 / 1314',1,1314,'2026-09-21T12:10','已完成'],['GE002','微风','露露','棉花糖 / 18',3,54,'2026-09-21T12:12','已完成'] ],[],{create:false});
  add('paidOrders','付费房订单','礼物与付费','检查计时、试看、退出和扣费记录；退款申请仅生成演示复核状态。',[
    f('user','用户'),f('roomId','房间 ID'),num('minutes','计费分钟'),num('price','单价 / 演示钻石'),num('total','消耗 / 演示钻石'),time('created','订单时间'),status('已完成|退款待复核|已退款')
  ],[['PO001','远山来信','L1001',5,10,50,'2026-09-21T11:10','已完成'],['PO002','微风','L1002',3,10,30,'2026-09-21T11:20','已完成'] ],['requestRefund'],{create:false});
  add('rechargeOrders','充值订单','财务管理','核对演示订单与渠道回执。禁止手工将待支付订单改为成功；此原型不连接支付。',[
    f('user','用户'),f('channel','渠道'),num('amount','金额 / 演示分'),num('coins','演示币数量'),time('created','订单时间'),status('已成功|待支付|已关闭|异常'),f('reconciliation','核对状态')
  ],[['RC001','远山来信','沙箱渠道 A',10000,1000,'2026-09-21T10:05','已成功','待核对'],['RC002','微风','沙箱渠道 B',3000,300,'2026-09-21T10:10','待支付','待核对'],['RC003','小晴','沙箱渠道 A',5000,500,'2026-09-21T09:12','异常','待核对'] ],['reconcile'],{create:false});
  add('withdrawals','提现审核','财务管理','演示申请 → 审核 → 待打款 → 模拟打款；不能直接修改金额或跳过审核。',[
    f('name','申请人'),f('account','收款账号 / 脱敏'),num('amount','申请 / 演示分'),num('fee','手续费 / 演示分'),num('net','应付 / 演示分'),time('created','申请时间'),status('待审核|待打款|已驳回|已打款')
  ],[['WD001','小晴','演示账户 ****1001',50000,0,50000,'2026-09-21T09:10','待审核'],['WD002','露露','演示账户 ****1002',30000,0,30000,'2026-09-21T09:30','待打款'],['WD003','小夏','演示账户 ****1004',20000,0,20000,'2026-09-20T17:00','已打款'] ],['approve','reject','payout'],{create:false});
  add('ledger','资金流水','财务管理','只读流水样例，按账户和币种查看；不同币种不混算，不开放直接增删改。这里不是完整账户账本。',[
    f('account','账户'),opt('currency','币种','演示币|演示钻石|演示分'),opt('kind','业务类型','充值|礼物消耗|收益|退款'),num('delta','变动',-100000000),num('balance','余额'),f('orderId','关联订单'),time('created','发生时间'),status('已记账')
  ],[['TX001','远山来信','演示币','充值',1000,1000,'RC001','2026-09-21T10:05','已记账'],['TX002','远山来信','演示钻石','礼物消耗',-1314,8686,'GE001','2026-09-21T12:10','已记账'] ],[],{create:false});
  add('rechargePlans','充值档位','财务管理','配置模拟充值档位、演示币数量和赠送文案；不发起真实交易。',[
    f('name','档位名称'),num('amount','金额 / 演示分',1),num('coins','演示币数量',1),num('bonus','赠送演示币'),num('sort','排序',1,999),status()
  ],[['RP001','基础档',1000,100,0,1,'已上架'],['RP002','标准档',5000,500,0,2,'已上架'],['RP003','畅享档',10000,1000,0,3,'已下架']]);
  add('channels','支付通道配置','财务管理','仅保存沙箱配置标识，不保存商户私钥、真实密钥或银行卡信息。',[
    f('name','通道名称'),opt('mode','环境','沙箱'),f('provider','供应商标识'),num('min','最低金额 / 演示分',1),num('max','最高金额 / 演示分',1),num('sort','优先级',1,999),status('已启用|已停用')
  ],[['CH001','沙箱渠道 A','沙箱','sandbox-a',100,100000,1,'已启用'],['CH002','沙箱渠道 B','沙箱','sandbox-b',100,50000,2,'已停用']]);
  add('videos','短视频审核','内容与安全','审核标题、作者、内容类型与示例材料；不加载真实视频或执行真实下架。',[
    f('name','视频标题'),f('author','发布人'),opt('category','内容分类','才艺|生活|游戏'),num('seconds','时长 / 秒',1,600),text('material','审核材料'),time('created','提交时间'),status('待审核|已上架|已驳回|已下架')
  ],[['VD001','今晚的第一首歌','小晴','才艺',38,'示例审核画面：正常演唱，无真实视频。','2026-09-21T09:20','待审核'],['VD002','城市的晚风','露露','生活',26,'示例审核画面：城市风景。','2026-09-21T09:30','已上架'] ],['approve','reject','takeDown'],{create:false});
  add('reports','举报处理','内容与安全','对举报证据进行人工复核，记录结论；涉及封禁请在用户或主播模块单独确认。',[
    f('target','举报对象'),opt('kind','举报类型','直播内容|聊天消息|用户资料|短视频'),opt('risk','风险等级','高|中|低'),text('reason','举报说明'),f('evidence','证据编号 / 示例'),time('created','举报时间'),status('待处理|处理中|已结案')
  ],[['RE001','L1003 / 星语','聊天消息','高','公屏疑似出现外部引流信息','DEMO-EV-001','2026-09-21T12:01','待处理'],['RE002','VD001 / 今晚的第一首歌','短视频','低','请求核对版权归属','DEMO-EV-002','2026-09-21T11:20','处理中'] ],['accept','resolve'],{create:false});
  add('appeals','申诉复核','内容与安全','记录申诉材料和复核结论；解除封禁必须在限制记录中执行，保留独立审计。',[
    f('user','申诉人'),f('caseId','关联案件'),text('reason','申诉说明'),time('created','提交时间'),status('待审核|已通过|已驳回')
  ],[['AP001','演示用户','HISTORY-RE-001','请重新复核历史处罚材料。','2026-09-21T10:20','待审核'] ],['approve','reject'],{create:false});
  add('words','敏感词管理','内容与安全','配置匹配方式、作用范围和处理建议；不在浏览器内充当实际审核服务。',[
    f('name','词条'),opt('match','匹配方式','精确匹配|包含匹配'),opt('scope','作用范围','全部|公屏|昵称|标题'),opt('effect','处理建议','拦截|进入审核|告警'),status('已启用|已停用')
  ],[['SW001','演示违规词','包含匹配','公屏','进入审核','已启用'],['SW002','示例广告词','精确匹配','标题','告警','已启用']]);
  add('banners','广告与推荐位','运营中心','配置投放位置、内部跳转、起止时间和排序；超出投放时间不会显示为当前有效。',[
    f('name','广告标题'),opt('position','展示位置','首页轮播|首页活动卡|直播间浮窗|个人中心'),opt('target','内部跳转','直播列表|活动中心|主播资料|消息中心'),num('sort','排序',1,999),time('start','开始时间'),time('end','结束时间'),status(),f('image','素材标识')
  ],[
    ['BA001','秋日音乐派对','首页轮播','活动中心',1,'2026-09-20T00:00','2026-10-01T23:59','已上架','demo-music-banner'],['BA002','发现更多好声音','首页活动卡','直播列表',2,'2026-09-20T00:00','2026-10-01T23:59','已上架','demo-voice-banner']
  ]);
  add('announcements','公告与通知','运营中心','编辑通知正文、投放位置、优先级与上线时间。',[
    f('name','公告标题'),opt('position','展示位置','首页公告|直播间公告|站内通知'),text('body','公告正文'),num('sort','优先级',1,999),time('start','开始时间'),time('end','结束时间'),status()
  ],[['AN001','文明互动提醒','首页公告','欢迎来到直播间，请文明发言，共同维护友善的社区环境。',1,'2026-09-20T00:00','2026-10-20T23:59','已上架']]);
  add('activities','活动配置','运营中心','配置活动时间、参与人群、奖励文案与预算上限；原型不执行真实奖励发放。',[
    f('name','活动名称'),opt('type','活动类型','互动任务|主播招募|节日活动'),opt('audience','参与人群','全部用户|新用户|VIP用户|主播'),time('start','开始时间'),time('end','结束时间'),num('budget','预算上限 / 演示币'),text('rules','活动规则'),status('草稿|已上架|已下架')
  ],[['AC001','秋日音乐派对','节日活动','全部用户','2026-09-20T00:00','2026-10-01T23:59',10000,'观看指定直播并完成互动，奖励规则仅作演示，不自动发放。','已上架'],['AC002','新主播成长计划','主播招募','主播','2026-09-22T00:00','2026-10-22T23:59',20000,'申请审核通过后加入成长计划，具体权益待确认。','草稿']]);
  add('tasks','任务与奖励','运营中心','配置每日任务、完成阈值、领取次数和演示奖励，不触发真实发放。',[
    f('name','任务名称'),opt('type','任务类型','观看直播|关注主播|连续签到'),num('threshold','完成阈值',1),num('reward','奖励 / 演示币'),num('limit','每日可领次数',1,100),status('已启用|已停用')
  ],[['TK001','每日观看','观看直播',10,10,1,'已启用'],['TK002','关注喜欢的主播','关注主播',1,5,1,'已停用']]);
  add('support','客服工单','运营中心','分派咨询与异常问题，记录处理说明和关闭结果。',[
    f('user','用户'),opt('type','问题类型','账号问题|直播问题|订单查询|意见反馈'),f('name','工单标题'),text('body','问题描述'),f('owner','处理人'),time('created','创建时间'),status('待处理|处理中|已结案')
  ],[['CS001','微风','直播问题','声音卡顿','示例：进入房间后声音不连续。','未分配','2026-09-21T10:00','待处理'],['CS002','远山来信','订单查询','核对充值订单','请核对示例订单 RC001。','演示客服','2026-09-21T10:30','处理中'] ],['assign','resolve'],{create:false});
  add('games','扩展入口管理','第三方入口','管理第三方入口、分类、上下架和维护文案；只配置展示，不实现投注、赔率或返奖。',[
    f('name','入口名称'),opt('category','入口分类','休闲游戏|互动工具|客服服务'),f('provider','供应商'),url('address','演示入口地址'),num('sort','排序',1,999),status('已启用|维护中|已停用'),text('maintenance','维护提示',{required:false})
  ],[['EX001','互动答题','互动工具','演示供应商','https://example.invalid/quiz',1,'已启用',''],['EX002','休闲小游戏','休闲游戏','演示供应商','https://example.invalid/game',2,'维护中','功能维护中，请稍后查看。'] ],['edit','toggle','maintain']);
  add('providers','供应商配置','第三方入口','维护接入环境、回调标识与可用状态；不保存密钥，不执行外部连通性测试。',[
    f('name','供应商名称'),opt('environment','接入环境','沙箱'),url('endpoint','接口地址 / 示例'),f('callback','回调标识'),num('timeout','超时 / 秒',1,120),status('已启用|已停用')
  ],[['SP001','演示供应商','沙箱','https://example.invalid/api','demo-callback-01',10,'已停用']]);
  add('admins','管理员账号','系统管理','配置后台账号展示、职责角色和停用状态；没有真实登录、密码存储或鉴权。',[
    f('name','姓名'),f('account','登录账号 / 示例'),opt('role','角色','系统管理员|内容运营|审核专员|财务专员|客服'),f('contact','联系方式 / 脱敏'),status('已启用|已停用')
  ],[['AD001','演示管理员','demo.admin','系统管理员','admin@example.invalid','已启用'],['AD002','演示运营','demo.ops','内容运营','ops@example.invalid','已启用'],['AD003','演示审核','demo.review','审核专员','review@example.invalid','已启用']]);
  const roleNames=['系统管理员','内容运营','审核专员','财务专员','客服'];
  const roles = {
    '系统管理员': {groups,write:true,export:true},
    '内容运营': {groups:['工作台','直播管理','主播与公会','用户管理','礼物与付费','运营中心','第三方入口'],write:true,export:true},
    '审核专员': {groups:['工作台','直播管理','主播与公会','用户管理','内容与安全'],write:true,export:false},
    '财务专员': {groups:['工作台','主播与公会','礼物与付费','财务管理'],write:true,export:true},
    '客服': {groups:['工作台','用户管理','运营中心'],write:false,export:false}
  };
  const settings = {};
  function config(id,title,group,description,fields,values){settings[id]={id,title,group,description,fields,values};}
  config('liveSettings','开播与流媒体设置','直播管理','配置开播、断流、录制与推拉流鉴权策略；不生成真实推流密钥。',[
    f('approval','开播前必须审核','checkbox'),f('adultOnly','主播须成年核验','checkbox'),num('reconnect','断流重连宽限 / 秒',5,300),opt('quality','默认清晰度','720p|1080p'),f('recording','自动录制','checkbox'),num('retention','录制保留 / 天',1,365),f('watermark','启用水印','checkbox'),f('pushAuth','推流鉴权','checkbox'),f('playAuth','播放鉴权','checkbox'),num('tokenTTL','播放令牌有效期 / 秒',60,86400),url('cdn','分发域名 / 示例'),text('failure','异常提示')
  ],{approval:true,adultOnly:true,reconnect:30,quality:'720p',recording:true,retention:30,watermark:true,pushAuth:true,playAuth:true,tokenTTL:3600,cdn:'https://live.example.invalid',failure:'直播暂时中断，正在等待主播恢复。'});
  config('roomSettings','互动与房间设置','直播管理','配置公屏、连麦、PK、房管与礼物展示的默认策略。',[
    f('chat','开启公屏','checkbox'),num('interval','发言间隔 / 秒',1,60),num('length','单条消息字数上限',10,500),f('links','拦截公屏外链','checkbox'),f('mic','允许连麦','checkbox'),num('seats','连麦人数上限',2,12),f('pk','开启 PK 入口','checkbox'),num('pkDuration','PK 时长 / 秒',60,1800),num('moderators','每房间房管上限',1,20),f('gift','开启礼物','checkbox'),f('effects','展示礼物特效','checkbox')
  ],{chat:true,interval:3,length:100,links:true,mic:true,seats:6,pk:true,pkDuration:300,moderators:3,gift:true,effects:true});
  config('monetization','付费与分成设置','礼物与付费','以下价格、分成和限制均为可编辑的示例规则，不代表实际收费方案。',[
    f('paid','启用付费房入口','checkbox'),num('preview','试看 / 秒',0,300),num('minute','每分钟 / 演示钻石',1,10000),num('unlock','私聊解锁 / 演示钻石',1,1000000),rate('hostShare','主播分成 %'),rate('guildShare','公会分成 %'),num('minimum','最低提现 / 演示分',1),opt('cycle','收益结算周期','周结|月结'),text('refund','退款处理说明')
  ],{paid:true,preview:20,minute:10,unlock:1888,hostShare:50,guildShare:10,minimum:10000,cycle:'月结',refund:'异常扣费提交复核，不直接修改历史流水。'});
  config('moderation','审核策略','内容与安全','设定审核范围、人工复核队列及风险处置建议。',[
    f('live','启用直播审核','checkbox'),f('video','短视频先审后发','checkbox'),f('profile','头像昵称审核','checkbox'),f('chat','公屏内容检测','checkbox'),num('interval','截帧检查间隔 / 秒',1,300),opt('risk','高风险处理建议','转人工复核|暂停展示并复核'),num('sla','人工响应目标 / 分钟',1,1440),text('notice','违规提示文案')
  ],{live:true,video:true,profile:true,chat:true,interval:10,risk:'转人工复核',sla:10,notice:'内容正在审核，请遵守社区规范。'});
  config('general','平台基础设置','系统管理','配置平台展示、客服信息、时区和维护状态。业务日期按配置时区展示。',[
    f('name','平台名称'),f('short','平台简称'),opt('timezone','业务时区','Asia/Shanghai|Asia/Tokyo|UTC'),f('registration','允许新用户注册','checkbox'),f('maintenance','维护模式','checkbox'),text('notice','维护提示'),f('support','客服联系标识'),url('terms','用户协议地址 / 示例'),url('privacy','隐私政策地址 / 示例')
  ],{name:'zhibo 直播平台',short:'zhibo',timezone:'Asia/Shanghai',registration:true,maintenance:false,notice:'系统维护中，请稍后再试。',support:'demo-support',terms:'https://example.invalid/terms',privacy:'https://example.invalid/privacy'});
  config('notifications','消息与通知设置','系统管理','配置开播提醒、审核反馈、订单通知与免打扰；不会发送真实消息。',[
    f('live','关注主播开播提醒','checkbox'),f('review','审核结果通知','checkbox'),f('order','订单状态通知','checkbox'),f('system','允许系统通知','checkbox'),f('quiet','启用免打扰','checkbox'),f('quietStart','免打扰开始','time'),f('quietEnd','免打扰结束','time'),num('limit','单用户每日通知上限',1,100),text('template','开播提醒模板')
  ],{live:true,review:true,order:true,system:true,quiet:true,quietStart:'22:00',quietEnd:'08:00',limit:10,template:'你关注的主播已开播，欢迎进入直播间。'});
  return {groups, modules, settings, roles, roleNames, version:2};
})();
