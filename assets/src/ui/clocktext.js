// dsh-closure-pet — 气泡里的时间文案（纯函数，无 DOM 依赖）
//
// 常规气泡 = 当前时间 / 日期+星期 / 距下班倒计时 / 一句阿米娅台词。
// 这里只产出文案与状态，字号与颜色由 ui/bubble.js 决定。

export const OFFWORK_DEFAULT = '17:30'

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

// 台词池：偏日常、可爱，贴合「阿米娅在陪博士上班」的氛围。
export const QUOTES = [
  '博士，今天也辛苦了～',
  '阿米娅在呢，有事随时叫我！',
  '再忙也要记得喝水哦。',
  '罗德岛今日也在正常运转！',
  '还有一会儿就下班啦，坚持一下！',
  '要是累了，就把事情交给明天的自己吧。',
  '阿米娅把今天的进度都记好了。',
  '博士的桌面，我来守护！',
  '别忘了伸个懒腰呀。',
  '今天的博士也很努力呢。',
  '要不要先吃点东西再继续？',
  '文件已经排好队等你啦。',
  '深呼吸——然后继续！',
  '我把灯光调亮了一点点，看得清吗？',
  '嘿嘿，被博士发现我在偷看时间了。',
]

export function pad2(n) {
  var v = Number(n) || 0
  return (v < 10 ? '0' : '') + v
}

/** 'HH:MM' -> 当天分钟数；非法返回 null */
export function parseOffwork(text) {
  var m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(text || ''))
  if (!m) return null
  return Number(m[1]) * 60 + Number(m[2])
}

/** 分钟数 -> '01 时 45 分' */
export function spanText(minutes) {
  var total = Math.max(0, Math.round(Number(minutes) || 0))
  var hours = Math.floor(total / 60)
  var mins = total % 60
  if (!hours) return mins + ' 分'
  return pad2(hours) + ' 时 ' + pad2(mins) + ' 分'
}

/**
 * 气泡时间信息。offworkText 非法时回落到 17:30。
 * @param {Date} now
 * @param {string} offworkText 'HH:MM'
 */
export function clockInfo(now, offworkText) {
  var d = now instanceof Date ? now : new Date()
  var off = parseOffwork(offworkText)
  if (off === null) off = parseOffwork(OFFWORK_DEFAULT)
  var cur = d.getHours() * 60 + d.getMinutes()
  var left = off - cur
  var info = {
    time: pad2(d.getHours()) + ':' + pad2(d.getMinutes()),
    date: (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + WEEKDAYS[d.getDay()],
    offwork: pad2(Math.floor(off / 60)) + ':' + pad2(off % 60),
    off: left <= 0,
    countdown: left > 0 ? '距下班 还有 ' + spanText(left) : '今天已经下班啦，早点休息~',
  }
  return info
}

var quoteIndex = -1

/** 顺序轮换台词（保证每条都会轮到） */
export function nextQuote() {
  quoteIndex = (quoteIndex + 1) % QUOTES.length
  return QUOTES[quoteIndex]
}

export function resetQuotes() { quoteIndex = -1 }
