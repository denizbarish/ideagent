const list = document.getElementById('liste')
const missing = document.getElementById('yok')
const empty = document.getElementById('bos')
const header = document.querySelector('header')

const row = (c) => {
  const li = document.createElement('li')
  const name = document.createElement('span')
  name.textContent = (c.Names?.[0] ?? c.Id.slice(0, 12)).replace(/^\//, '')
  const state = document.createElement('small')
  state.textContent = c.State
  const btn = document.createElement('button')
  const running = c.State === 'running'
  btn.textContent = running ? 'Durdur' : 'Başlat'
  btn.addEventListener('click', async () => {
    btn.disabled = true
    await ideagent.docker.request('POST', `/containers/${encodeURIComponent(c.Id)}/${running ? 'stop' : 'start'}`)
    await load()
    ideagent.panel.post({ type: 'yenile' })
  })
  li.append(name, state, btn)
  return li
}

// Docker yoksa yol gösteren boş durum; Docker açılınca 5 saniyelik denemeyle kendiliğinden bağlanır
let retry = null
async function load() {
  try {
    const r = await ideagent.docker.request('GET', '/containers/json?all=1')
    const items = JSON.parse(r.body)
    missing.hidden = true
    header.hidden = false
    empty.hidden = items.length > 0
    list.replaceChildren(...items.map(row))
    clearTimeout(retry)
    retry = null
  } catch {
    missing.hidden = false
    header.hidden = true
    empty.hidden = true
    list.replaceChildren()
    clearTimeout(retry)
    retry = setTimeout(() => void load(), 5000)
  }
}

document.getElementById('yenile').addEventListener('click', () => void load())
document.getElementById('dene').addEventListener('click', () => void load())
void load()
