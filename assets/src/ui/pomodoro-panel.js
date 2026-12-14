import { PHASES } from '../core/pomodoro.js'

export function addPomodoroControls(panel, timer, unlockAudio, reposition) {
  function element(parent, tag, css, text) {
    const node = document.createElement(tag)
    node.style.cssText = css
    if (text) node.textContent = text
    if (tag === 'button') node.type = 'button'
    parent.appendChild(node)
    return node
  }

  const box = element(panel, 'div', 'margin:2px 0 9px;border:1px solid #ffffff24;background:#ffffff08;border-radius:9px;overflow:hidden')
  const line = 'display:flex;align-items:center;justify-content:space-between;gap:6px;'
  const header = element(box, 'button', line + 'width:100%;padding:6px 9px;cursor:pointer;background:none;border:0;font:inherit;color:inherit')
  header.setAttribute('aria-label', '番茄钟')
  element(header, 'strong', 'font-weight:600', '番茄钟')
  const status = element(header, 'span', 'font-variant-numeric:tabular-nums;color:#b9beff')
  const body = element(box, 'div', 'padding:0 9px 9px')
  const bar = element(body, 'div', 'background:#ffffff18;border-radius:3px;height:4px;overflow:hidden')
  const fill = element(bar, 'div', 'height:100%;border-radius:3px')
  const stats = element(body, 'div', 'font-size:11px;color:#aab2c8;margin:6px 0')
  const fields = element(body, 'div', line)
  const inputs = {}
  for (const [key, title] of Object.entries(PHASES)) {
    const label = element(fields, 'label', 'display:grid;gap:3px;color:#cfd6e6;font-size:11px', title + ' / 分')
    const input = element(label, 'input', 'box-sizing:border-box;width:54px;background:#141621;color:#f0f1ff;border:1px solid #ffffff26;border-radius:5px;padding:4px;font:inherit;font-size:13px')
    input.type = 'number'
    input.min = 1
    input.max = 120
    input.title = '1 至 120 分钟'
    input.value = timer.snapshot().durations[key]
    input.addEventListener('change', () => {
      timer.configure(key, input.valueAsNumber)
      input.value = timer.snapshot().durations[key]
    })
    inputs[key] = input
  }

  const actions = element(body, 'div', line + 'margin-top:9px')
  const style = 'padding:5px 8px;color:#fff;cursor:pointer;border:0;border-radius:6px;font:inherit;'
  const primary = element(actions, 'button', style + 'flex:1;background:#6562cf')
  const reset = element(actions, 'button', style + 'background:#ffffff17')
  primary.addEventListener('click', () => { unlockAudio(); timer.toggle() })
  reset.addEventListener('click', timer.reset)

  function expand(open) {
    body.hidden = !open
    header.setAttribute('aria-expanded', String(open))
    update(timer.snapshot())
    reposition()
  }
  header.addEventListener('click', () => expand(body.hidden))
  function update(view) {
    const color = view.phase === 'focus' ? '#b9beff' : '#80dfb4'
    status.textContent = (view.active ? view.label + ' ' : '') + view.text + (body.hidden ? '  ▸' : '  ▾')
    status.style.color = color
    if (body.hidden) return
    fill.style.width = view.progress * 100 + '%'
    fill.style.background = color
    stats.textContent = '今日完成 ' + view.today + ' 轮 · 每 4 轮长休'
    primary.textContent = view.running ? '暂停' : view.active ? '继续' : '开始专注'
    reset.textContent = view.phase === 'focus' ? '重置' : '跳过休息'
    reset.disabled = !view.active
    reset.style.opacity = view.active ? '1' : '.45'
    for (const input of Object.values(inputs)) input.disabled = view.active
  }
  expand(false)
  return update
}
