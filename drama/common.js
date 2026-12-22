/* 黄果短剧AI · 演示原型 公共数据与逻辑（PC / H5 共用）
 * 所有剧集、封面、台词与数据均为虚构示例，不对接任何真实片源。 */

const BRAND = '黄果短剧AI'
const FREE_EPS = 10 // 前 N 集免费
const EP_PRICE = 30 // 单集解锁金币
const GENRES = ['都市', '古装', '甜宠', '悬疑', '战神', '重生', '家庭', '逆袭', '穿越', '职场']
const ORIENT_TEXT = { v: '竖屏', h: '横屏' }

// [剧名, 题材, 总集数, 状态, 已更新集数, 评分, 播放量(万), 简介, 封面色相, 上线天数前, 画幅 v竖屏/h横屏]
const RAW = [
  ['归途有灯', ['家庭', '都市'], 60, '已完结', 0, 9.1, 1286, '离家十年的林岚回到小城，发现父亲独自守着那盏旧台灯，和一屋子没说出口的话。', 28, 30, 'v'],
  ['长安夜雪', ['古装', '悬疑'], 80, '已完结', 0, 9.3, 2410, '长安城连降大雪，一桩旧案随雪夜重启，女捕快沈霜与落魄书生联手追查真相。', 210, 12, 'h'],
  ['她的第二人生', ['重生', '逆袭'], 72, '连载中', 48, 8.9, 1980, '被合伙人算计失去一切的苏晚睁开眼，回到了创业第一天。这一次，她每一步都算得清清楚楚。', 330, 2, 'v'],
  ['云顶之上', ['职场', '都市'], 50, '已完结', 0, 8.6, 860, '航空公司新人乘务员许念在一次次航班中成长，也渐渐看清自己真正想去的地方。', 195, 40, 'v'],
  ['迷雾小镇', ['悬疑'], 40, '已完结', 0, 9.0, 1532, '每到起雾的夜晚，小镇就会有人失踪。新来的警员发现，所有线索都指向三十年前的一张合影。', 160, 20, 'h'],
  ['北境将军', ['战神', '古装'], 90, '已完结', 0, 8.8, 2105, '镇守北境十年的将军卸甲归乡，却发现故里早已物是人非，他决定换一种方式守护。', 0, 55, 'h'],
  ['星河入梦', ['甜宠'], 60, '已完结', 0, 8.7, 1720, '天文台实习生与毒舌研究员共用一台望远镜，在一次次观测里，把彼此看进了心里。', 260, 25, 'v'],
  ['回到十八岁那年', ['重生', '家庭'], 66, '连载中', 30, 9.2, 1655, '中年失意的陈默意外回到高考前夕，他想弥补的，不只是那一场考试。', 45, 1, 'v'],
  ['掌柜的千金', ['古装', '甜宠'], 70, '已完结', 0, 8.5, 990, '酒楼掌柜之女精于算账，偏偏遇上一个只会吃白食的落难公子。', 15, 60, 'v'],
  ['消失的第七天', ['悬疑', '都市'], 36, '连载中', 22, 9.1, 1210, '醒来后，程野发现自己丢失了整整一周的记忆，而手机里多了一条陌生人的留言。', 220, 3, 'v'],
  ['隔壁的甜品师', ['甜宠', '都市'], 48, '已完结', 0, 8.4, 780, '加班到深夜的程序员总会在门口收到一份甜点，送甜点的人，就住在隔壁。', 340, 18, 'v'],
  ['骑手逆袭记', ['逆袭', '都市'], 80, '已完结', 0, 8.6, 1430, '外卖骑手周平白天送餐、夜里自学编程，一个被所有人看不起的想法，改变了整座城市的配送。', 35, 35, 'v'],
  ['一纸婚约', ['都市', '甜宠'], 64, '已完结', 0, 8.3, 1102, '为了保住祖父的老茶庄，林知意与一个陌生人签下为期一年的婚约。', 300, 45, 'v'],
  ['青衫少年行', ['古装', '逆袭'], 75, '连载中', 40, 8.9, 1388, '寒门少年背着一把旧剑出山，一路行侠，也一路寻找失散的师兄。', 140, 5, 'v'],
  ['老宅里的秘密', ['悬疑', '家庭'], 30, '已完结', 0, 8.7, 690, '外婆去世后，三兄妹回到老宅分家产，却在阁楼里找到一封从未寄出的信。', 25, 70, 'h'],
  ['我在古代开书院', ['穿越', '古装'], 85, '已完结', 0, 8.8, 1890, '现代语文老师穿越到古代，决定开一所人人都能读书的书院。', 90, 28, 'v'],
  ['妈妈的小饭馆', ['家庭'], 45, '已完结', 0, 9.4, 1560, '开了三十年的小饭馆要拆迁了，散落各地的老食客一个个回来，只为再吃一碗面。', 18, 15, 'h'],
  ['龙门守望者', ['战神', '都市'], 100, '连载中', 68, 8.4, 2230, '退伍老兵隐于市井做保安，直到有人盯上了他守护的那条老街。', 230, 4, 'v'],
  ['实习生的反击', ['职场', '逆袭'], 56, '已完结', 0, 8.6, 1015, '被当作背锅侠的实习生，用一份数据报告让整个部门刮目相看。', 180, 22, 'v'],
  ['时光邮局', ['穿越', '甜宠'], 52, '已完结', 0, 9.0, 1345, '一封寄往十年后的信被误投到了十年前，两个人在不同的时间里开始通信。', 280, 10, 'v'],
  ['雪落江南', ['古装', '甜宠'], 68, '已完结', 0, 8.7, 1180, '北方将门之女嫁入江南书香世家，两种截然不同的家风碰撞出意想不到的温情。', 200, 50, 'h'],
  ['镜中人', ['悬疑'], 32, '连载中', 18, 8.9, 920, '修复古镜的匠人发现，镜子里的自己总会比他慢上一秒。', 270, 6, 'v'],
  ['早餐店的春天', ['家庭', '都市'], 40, '已完结', 0, 8.5, 640, '凌晨四点开门的早餐店里，每一位客人都带着一个故事。', 40, 80, 'v'],
  ['风起少年时', ['逆袭', '都市'], 60, '已完结', 0, 8.8, 1270, '县城篮球队的五个少年，想打进一次全省比赛。', 190, 33, 'h']
]

const TODAY = new Date(2026, 9, 25)
const DRAMAS = RAW.map((r, i) => {
  const d = new Date(TODAY)
  d.setDate(d.getDate() - r[9])
  return {
    id: i + 1, t: r[0], tags: r[1], eps: r[2], serial: r[3],
    upd: r[3] === '连载中' ? r[4] : r[2],
    score: r[5], play: r[6], summary: r[7], hue: r[8],
    ts: d.getTime(), date: `${d.getMonth() + 1}-${String(d.getDate()).padStart(2, '0')}`,
    orient: r[10]
  }
})

const TOPICS = [
  { id: 1, t: '重生逆袭 · 人生重来', desc: '跌倒过的人，第二次站得更稳', hue: 330, ids: [3, 8, 12, 19, 24, 14] },
  { id: 2, t: '古风大赏', desc: '长街灯影、江南烟雨，一次看个够', hue: 200, ids: [2, 6, 9, 14, 16, 21] },
  { id: 3, t: '悬疑烧脑夜', desc: '关灯之后，线索才刚刚开始', hue: 220, ids: [5, 10, 15, 22, 2] },
  { id: 4, t: '治愈家庭档', desc: '一碗面、一盏灯，都是回家的理由', hue: 28, ids: [1, 17, 23, 15, 8] }
]

const WISH_SEED = [
  { id: 'w1', t: '《长安夜雪》第二季', desc: '沈霜和书生的故事还没讲完', votes: 3821, status: 'open' },
  { id: 'w2', t: '校园悬疑题材', desc: '想看发生在高中校园里的推理故事', votes: 2954, status: 'open' },
  { id: 'w3', t: '非遗手艺人系列', desc: '木雕、刺绣、古籍修复的匠人故事', votes: 2410, status: 'open' },
  { id: 'w4', t: '《时光邮局》番外', desc: '想看两人见面之后的日常', votes: 1876, status: 'open' },
  { id: 'w5', t: '航空职场续集', desc: '云顶之上的机组成员们再出发', votes: 1502, status: 'open' },
  { id: 'w6', t: '小城美食纪事', desc: '已制作为《妈妈的小饭馆》', votes: 5210, status: 'done', link: 17 },
  { id: 'w7', t: '古代女子书院', desc: '已制作为《我在古代开书院》', votes: 4630, status: 'done', link: 16 }
]

const HOT_WORDS = ['长安夜雪', '重生', '妈妈的小饭馆', '悬疑', '她的第二人生', '甜宠', '横屏', '穿越']

const VIP_PLANS = [
  { id: 'week', name: '周卡', days: 7, price: 12, orig: 18 },
  { id: 'month', name: '月卡', days: 30, price: 30, orig: 45, hot: '最多人选' },
  { id: 'quarter', name: '季卡', days: 90, price: 78, orig: 135 },
  { id: 'year', name: '年卡', days: 365, price: 198, orig: 540, hot: '超值' }
]
const COIN_PACKS = [
  { coins: 100, price: 10 }, { coins: 300, price: 28, bonus: 30 },
  { coins: 600, price: 50, bonus: 100 }, { coins: 1200, price: 98, bonus: 260 }
]
const VIP_BENEFITS = [
  ['全集畅看', '会员剧集无需解锁'], ['抢先看', '连载剧提前 2 集'], ['免广告', '播放无任何贴片'],
  ['1080P', '高清画质优先'], ['倍速播放', '最高 2.0 倍速'], ['专属标识', '尊贵会员徽章'],
  ['心愿加权', '投票计 3 倍票数'], ['每日金币', '签到额外 +20']
]

// 模拟台词（原创），用于演示播放画面
const LINES = [
  '……你终于回来了。', '这件事，我会查清楚。', '别回头，往前走。', '我等这一天，等了很久。',
  '你以为我还是从前的我吗？', '天亮之前，一定要赶到。', '有些话，现在不说就晚了。',
  '这一次，换我来守护你。', '那封信……是谁寄出的？', '先吃饭吧，菜要凉了。',
  '规矩是人定的，也能由人改。', '我只想要一个答案。'
]

/* ---------- 查询 ---------- */
const byId = id => DRAMAS.find(d => d.id === +id)
const hot = n => [...DRAMAS].sort((a, b) => b.play - a.play).slice(0, n)
const latest = n => [...DRAMAS].sort((a, b) => b.ts - a.ts).slice(0, n)
const byScore = n => [...DRAMAS].sort((a, b) => b.score - a.score).slice(0, n)
function similar(d, n) {
  return DRAMAS.filter(x => x.id !== d.id)
    .map(x => ({ x, s: x.tags.filter(t => d.tags.includes(t)).length * 1e5 + x.play }))
    .sort((a, b) => b.s - a.s).slice(0, n).map(o => o.x)
}
function searchDramas(kw) {
  kw = kw.trim()
  if (!kw) return []
  return DRAMAS.filter(d => d.t.includes(kw) || d.tags.some(t => t.includes(kw)) ||
    d.summary.includes(kw) || ORIENT_TEXT[d.orient].includes(kw))
}
function filterDramas({ g = '全部', st = '全部', o = '全部', s = 'hot' }) {
  const list = DRAMAS.filter(d =>
    (g === '全部' || d.tags.includes(g)) &&
    (st === '全部' || d.serial === st) &&
    (o === '全部' || ORIENT_TEXT[d.orient] === o))
  const sorter = { hot: (a, b) => b.play - a.play, new: (a, b) => b.ts - a.ts, score: (a, b) => b.score - a.score }
  return list.sort(sorter[s] || sorter.hot)
}

/* ---------- 本地状态（仅存本浏览器，用于演示） ---------- */
const Store = (() => {
  const KEY = 'shiguang_demo_v1'
  const def = { fav: [], hist: [], vip: 0, coins: 100, unlocked: {}, votes: {}, wishes: [] }
  let s
  try { s = Object.assign({}, def, JSON.parse(localStorage.getItem(KEY) || '{}')) } catch (e) { s = { ...def } }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) {} }
  return {
    get s() { return s },
    save,
    reset() { s = JSON.parse(JSON.stringify(def)); save() }
  }
})()

const isVip = () => Store.s.vip > Date.now()
const vipUntil = () => { const d = new Date(Store.s.vip); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }
const isFav = id => Store.s.fav.includes(id)
function toggleFav(id) {
  const f = Store.s.fav
  const i = f.indexOf(id)
  i >= 0 ? f.splice(i, 1) : f.unshift(id)
  Store.save()
  return i < 0
}
function addHist(id, ep) {
  Store.s.hist = [{ id, ep, at: Date.now() }, ...Store.s.hist.filter(h => h.id !== id)].slice(0, 30)
  Store.save()
}
const lastEp = id => (Store.s.hist.find(h => h.id === id) || {}).ep
const isUnlocked = (d, ep) => (Store.s.unlocked[d.id] || []).includes(ep)
const canWatch = (d, ep) => ep <= FREE_EPS || isVip() || isUnlocked(d, ep)
function unlockEp(d, ep) {
  if (Store.s.coins < EP_PRICE) return false
  Store.s.coins -= EP_PRICE
  ;(Store.s.unlocked[d.id] = Store.s.unlocked[d.id] || []).push(ep)
  Store.save()
  return true
}
function openVip(days) {
  Store.s.vip = Math.max(Store.s.vip, Date.now()) + days * 864e5
  Store.save()
}
function addCoins(n) { Store.s.coins += n; Store.save() }
function allWishes() {
  return [...Store.s.wishes, ...WISH_SEED].map(w => ({ ...w, votes: w.votes + (Store.s.votes[w.id] || 0) }))
}
function voteWish(id) {
  if (Store.s.votes[id]) return false
  Store.s.votes[id] = isVip() ? 3 : 1
  Store.save()
  return true
}
function addWish(t, desc) {
  const w = { id: 'u' + Date.now(), t, desc, votes: 0, status: 'open', mine: true }
  Store.s.wishes.unshift(w)
  Store.s.votes[w.id] = isVip() ? 3 : 1
  Store.save()
}

/* ---------- 格式化 ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const fmtPlay = w => w >= 10000 ? (w / 10000).toFixed(1) + '亿' : w + '万'
const epsText = d => d.serial === '已完结' ? `全${d.eps}集` : `更新至${d.upd}集`
const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const epDuration = (d, ep) => 60 + ((d.id * 7 + ep * 13) % 90)
const subLine = (d, ep, t) => LINES[(Math.floor(t / 4) + ep + d.id) % LINES.length]

/* ---------- 图标 ---------- */
const ICON_PATHS = {
  play: '<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" fill="currentColor" stroke="none"/>',
  next: '<path d="M5 5l10 7-10 7z" fill="currentColor" stroke="none"/><path d="M18 5v14"/>',
  prev: '<path d="M19 5L9 12l10 7z" fill="currentColor" stroke="none"/><path d="M6 5v14"/>',
  heart: '<path d="M12 20.5s-7.5-4.6-9.5-9.2C1 7.8 3.3 4 7 4c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.7 0 6 3.8 4.5 7.3-2 4.6-9.5 9.2-9.5 9.2z"/>',
  heartFill: '<path d="M12 20.5s-7.5-4.6-9.5-9.2C1 7.8 3.3 4 7 4c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.7 0 6 3.8 4.5 7.3-2 4.6-9.5 9.2-9.5 9.2z" fill="currentColor"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  share: '<path d="M4 13v6a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6M12 3v12M7 8l5-5 5 5"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  flame: '<path d="M12 3s5 4.5 5 10a5 5 0 0 1-10 0c0-2.4 1.2-3.9 2.2-5 .2 1.8 1 2.8 2 3.2C11 8.6 12 3 12 3z"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.2-6 8-6s7 2 8 6"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  gift: '<rect x="3.5" y="8" width="17" height="5" rx="1"/><path d="M5 13v7h14v-7M12 8v12M12 8c-2-4-6-4-6-1.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  rotate: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 3.5h4.5M9.5 1.5l2 2-2 2"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  monitor: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'
}
const icon = (name, cls = '') =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`

const LOGO = `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb238"/><stop offset="1" stop-color="#ff5e3a"/></linearGradient></defs><rect x="4" y="2" width="24" height="28" rx="7" fill="url(#lg)"/><path d="M13 10.5v11l9-5.5z" fill="#fff"/></svg>`

/* ---------- 公共片段 ---------- */
function orientBadge(d) {
  return `<span class="cv-orient ${d.orient}"><i></i>${ORIENT_TEXT[d.orient]}</span>`
}
function cover(d, o = {}) {
  return `<div class="cover v${d.id % 3}${o.mini ? ' mini' : ''}" style="--h:${d.hue}">
    <div class="cv-title">${esc(d.t)}</div>
    ${d.serial === '连载中' ? '<span class="cv-badge">连载中</span>' : ''}
    ${o.rank ? `<span class="cv-rank r${o.rank}">${o.rank}</span>` : ''}
    ${orientBadge(d)}
    <span class="cv-eps">${epsText(d)}</span>
  </div>`
}
const tagsHTML = d => d.tags.map(t => `<span class="tag">${t}</span>`).join('') +
  `<span class="tag orient">${ORIENT_TEXT[d.orient]}</span>`

function rankList(list) {
  return `<ol class="rank">${list.map((d, i) => `<li><a href="#/detail/${d.id}">
    <span class="rk rk${i + 1}">${i + 1}</span>
    <div class="rk-cv">${cover(d, { mini: 1 })}</div>
    <div class="rk-info"><b>${esc(d.t)}</b><small>${d.tags.join(' · ')} · ${ORIENT_TEXT[d.orient]}</small><small class="hot">${icon('flame')} ${fmtPlay(d.play)}热度</small></div>
  </a></li>`).join('')}</ol>`
}

function epGrid(d, from, to, cur, hrefFn) {
  let h = ''
  for (let ep = from; ep <= to; ep++) {
    const pend = ep > d.upd
    const free = ep <= FREE_EPS
    const unlocked = !free && (isVip() || isUnlocked(d, ep))
    const cls = ['ep', cur === ep && 'cur', !free && !unlocked && 'lock', pend && 'pend'].filter(Boolean).join(' ')
    const tag = pend ? '' : !free ? (unlocked ? '<i class="ep-tag done">已解锁</i>' : '<i class="ep-tag">VIP</i>') : ''
    h += pend
      ? `<span class="${cls}" title="待更新">待更</span>`
      : `<a class="${cls}" href="${hrefFn(ep)}">${ep}${tag}</a>`
  }
  return h
}

// 选集：超过 30 集时分页
function mountEpPicker(tabsEl, gridEl, d, cur, hrefFn) {
  const size = 30
  const pages = Math.ceil(d.eps / size)
  let pg = cur ? Math.floor((cur - 1) / size) : 0
  function draw() {
    tabsEl.style.display = pages > 1 ? '' : 'none'
    tabsEl.innerHTML = Array.from({ length: pages }, (_, i) =>
      `<button class="${i === pg ? 'on' : ''}" data-p="${i}">${i * size + 1}-${Math.min(d.eps, (i + 1) * size)}</button>`).join('')
    gridEl.innerHTML = epGrid(d, pg * size + 1, Math.min(d.eps, (pg + 1) * size), cur, hrefFn)
  }
  tabsEl.onclick = e => {
    const b = e.target.closest('[data-p]')
    if (b) { pg = +b.dataset.p; draw() }
  }
  draw()
}

function lockHTML(d, ep) {
  return `<div class="lock-box">
    <div class="lock-ico">${icon('lock')}</div>
    <h3>第 ${ep} 集需解锁观看</h3>
    <p>前 ${FREE_EPS} 集免费 · 当前金币 <b>${Store.s.coins}</b></p>
    <button class="btn primary lg" data-act="coin">${icon('coin')}${EP_PRICE} 金币解锁本集</button>
    <button class="btn vip lg" data-act="vip">${icon('crown')}开通会员，全集畅看</button>
    <p class="tiny">演示环境，不产生真实扣费</p>
  </div>`
}
function bindLock(root, d, ep, { onUnlocked, onVip }) {
  root.querySelector('[data-act=coin]').onclick = () => {
    if (unlockEp(d, ep)) { toast('解锁成功，开始播放'); onUnlocked() } else { toast('金币不足，去充值或开通会员'); onVip() }
  }
  root.querySelector('[data-act=vip]').onclick = onVip
}

/* ---------- 模拟播放器：用计时器驱动进度，代替真实视频 ---------- */
class SimPlayer {
  constructor({ onTick, onEnd }) {
    this.onTick = onTick
    this.onEnd = onEnd
    this.t = 0
    this.dur = 90
    this.rate = 1
    this.playing = false
    this.timer = null
  }
  load(dur) { this.pause(); this.t = 0; this.dur = dur; this.onTick(this) }
  play() {
    if (this.playing) return
    if (this.t >= this.dur) this.t = 0
    this.playing = true
    this.timer = setInterval(() => {
      this.t = Math.min(this.dur, this.t + 0.25 * this.rate)
      this.onTick(this)
      if (this.t >= this.dur) { this.pause(); this.onEnd && this.onEnd() }
    }, 250)
    this.onTick(this)
  }
  pause() { this.playing = false; clearInterval(this.timer); this.timer = null; this.onTick && this.onTick(this) }
  toggle() { this.playing ? this.pause() : this.play() }
  seek(p) { this.t = Math.max(0, Math.min(1, p)) * this.dur; this.onTick(this) }
  skip(sec) { this.t = Math.max(0, Math.min(this.dur, this.t + sec)); this.onTick(this) }
  destroy() { this.pause(); this.onTick = () => {} }
}

const stageInner = (d, ep) => `<div class="stage-bg"></div><div class="stage-figure"></div>
  <span class="stage-label">演示画面 · ${ORIENT_TEXT[d.orient]} ${d.orient === 'v' ? '9:16' : '16:9'} · 第${ep}集</span>
  <div class="stage-sub"></div><div class="stage-big">${icon('play')}</div>`

/* ---------- 弹窗 / 提示 ---------- */
function toast(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove())
  const el = document.createElement('div')
  el.className = 'toast'
  el.textContent = msg
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 1800)
}
function modal(inner) {
  const mask = document.createElement('div')
  mask.className = 'modal-mask'
  mask.innerHTML = `<div class="modal"><button class="modal-x" data-close>${icon('close')}</button>${inner}</div>`
  const close = () => mask.remove()
  mask.addEventListener('click', e => { if (e.target === mask || e.target.closest('[data-close]')) close() })
  document.body.appendChild(mask)
  return { el: mask, close }
}
function confirmPay(title, desc, onOk) {
  const m = modal(`<h3>${title}</h3><p>${desc}</p>
    <p class="muted" style="font-size:12px;margin-top:8px">演示环境：点击确认仅模拟支付成功，不产生任何真实扣费。</p>
    <div class="modal-act"><button class="btn ghost" data-close>取消</button><button class="btn primary" data-ok>确认支付（模拟）</button></div>`)
  m.el.querySelector('[data-ok]').onclick = () => { m.close(); onOk() }
}
function shareLink() {
  const url = location.href
  ;(navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject())
    .then(() => toast('链接已复制'), () => toast('分享链接：' + url))
}

/* ---------- 路由 ---------- */
function parseHash() {
  const h = location.hash.slice(1) || '/'
  const [p, q = ''] = h.split('?')
  return { parts: p.split('/').filter(Boolean), q: new URLSearchParams(q) }
}
