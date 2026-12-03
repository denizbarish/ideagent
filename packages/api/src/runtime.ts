export type PluginEventName = 'project.active' | 'session.status' | 'git.changed'

export type PluginEvents = {
  'project.active': { projectId: string | null }
  'session.status': { projectId: string; chatId: string; status: 'idle' | 'running' | 'awaiting' }
  'git.changed': { projectId: string }
}

export type StatusTone = 'default' | 'ok' | 'warn' | 'error'

export type FetchInit = { method?: string; headers?: Record<string, string>; body?: string }
export type FetchResponse = { status: number; headers: Record<string, string>; body: string }
export type GitDiff = { diff: string; truncated: boolean }

// Eklentinin host betiğinde ve panelinde window.ideagent olarak gelen API
export interface IdeagentPluginApi {
  readonly apiVersion: 1
  commands: { on(id: string, handler: () => void | Promise<void>): () => void }
  status: { set(id: string, item: { text: string; tone?: StatusTone }): Promise<void> }
  events: { on<E extends PluginEventName>(name: E, cb: (payload: PluginEvents[E]) => void): () => void }
  // Host'ta panellere, panelde host'a gider
  panel: { post(message: unknown): void; onMessage(cb: (message: unknown) => void): () => void }
  storage: { get(key: string): Promise<unknown>; set(key: string, value: unknown): Promise<void> }
  // path ve readFile "project" izni ister
  project: { current(): Promise<{ id: string; name: string; path: string | null } | null>; readFile(path: string): Promise<string> }
  // "network" izni; yalnız manifestteki https host'ları
  net: { fetch(url: string, init?: FetchInit): Promise<FetchResponse> }
  // "project" izni; etkin projenin git farkı (salt okuma, proje klasörüyle sınırlı). base verilirse base...HEAD, yoksa
  // commit edilmemiş değişiklikler (HEAD'e göre). 96 KB'yi aşan fark dosya sınırında kesilir (truncated), ikili dosya
  // özetlenir, yeniden adlandırma silme ve ekleme olarak görünür; eklenti başına dakikada en çok 10 çağrı
  git: { diff(base?: string): Promise<GitDiff> }
  // "ai" izni; araçsız tek seferlik metin üretimi, hesabın ucuz modeliyle. Hesap: projenin hesabı bağlı bir Claude hesabıysa
  // o, değilse ilk bağlı Claude hesabı; hiç yoksa "Claude Hesabı Gerekli" hatası. Eklenti anahtar görmez; maliyet kullanıma
  // sayılır, harcama sınırı aşıldıysa reddedilir. Çağrı paneldeki yeni bir kullanıcı girdisinden sonraki 10 sn içinde
  // olmalı; eklenti başına dakikada en çok 3 çağrı, istem en çok 128 KB
  ai: { complete(prompt: string): Promise<string> }
  // "docker" izni; Docker Engine API: okuma ve var olan konteyneri başlat/durdur/yeniden başlat, gövdesiz
  docker: { request(method: 'GET' | 'POST', path: string): Promise<{ status: number; body: string }> }
}
