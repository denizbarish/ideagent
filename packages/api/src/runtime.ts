import type { GithubAccess } from './manifest.ts'

export type PluginEventName = 'project.active' | 'session.status' | 'git.changed' | 'github.account' | 'app.visibility'

export type PluginEvents = {
  'project.active': { projectId: string | null }
  'session.status': { projectId: string; chatId: string; status: 'idle' | 'running' | 'awaiting' }
  'git.changed': { projectId: string }
  // "github" izni; hesap bağlandı, ayrıldı ya da token geçersiz/eksik scope oldu
  'github.account': { connected: boolean; login: string | null; problem: GithubProblem }
  // Uygulama penceresi görünür/görünmez oldu; görünmezken host GitHub'a ağdan çıkmaz
  'app.visibility': { visible: boolean }
}

export type StatusTone = 'default' | 'ok' | 'warn' | 'error'

export type FetchInit = { method?: string; headers?: Record<string, string>; body?: string }
export type FetchResponse = { status: number; headers: Record<string, string>; body: string }
export type GitDiff = { diff: string; truncated: boolean }

// GitHub ("github" izni). Zamanlar epoch ms; repo "sahip/ad"; avatar host'ta indirilmiş data URL ya da null
export type GithubRef = { repo: string; number: number }
export type GithubPerson = { login: string; avatar: string | null }
export type GithubListKind = 'review-requested' | 'authored' | 'assigned' | 'mentioned'
export type GithubCheckState = 'success' | 'failure' | 'pending' | 'none'
export type GithubReviewState = 'approved' | 'changes_requested' | 'review_required' | 'none'
export type GithubMergeMethod = 'merge' | 'squash' | 'rebase'
export type GithubProblem = 'revoked' | 'scope' | null
export type GithubLabel = { name: string; color: string }

export type GithubItem = {
  kind: 'pr' | 'issue'
  repo: string
  number: number
  title: string
  url: string
  author: GithubPerson | null
  createdAt: number
  updatedAt: number
  labels: GithubLabel[]
  assignees: GithubPerson[]
  comments: number
  // Yalnız kind 'pr'; mergeable GitHub hesaplamadıysa null; waitingOn sıradaki adımın kimde olduğu (takıma gelen inceleme
  // isteği kullanıcının takımı bilinmediğinden 'me' sayılmaz, 'reviewers' kalır)
  pr?: {
    draft: boolean
    checks: GithubCheckState
    review: GithubReviewState
    mergeable: boolean | null
    additions: number
    deletions: number
    waitingOn: 'me' | 'author' | 'reviewers' | 'checks' | null
    // Bağlı hesaba son inceleme isteğinin zamanı (ms; timeline ReviewRequestedEvent). Takıma gelen istek ya da bilinmiyorsa null
    requestedAt: number | null
  }
}

// cursor opak; bir sonraki sayfa için aynen geri verilir. stale: ağa çıkılamadı ya da oran sınırı, önbellek döndü.
// total: list() için aramanın toplam sonucu; notifications() için yalnız bu sayfadaki öğe sayısı (GitHub toplam vermez)
export type GithubPage<T> = { items: T[]; cursor: string | null; total: number; fetchedAt: number; stale: boolean }

export type GithubNotification = {
  id: string
  repo: string
  title: string
  reason: string
  unread: boolean
  updatedAt: number
  type: 'pr' | 'issue' | 'other'
  // PR ya da issue bildirimiyse öğe; değilse null
  ref: GithubRef | null
}

export type GithubTimelineEntry = { kind: 'comment' | 'review' | 'commit' | 'event'; author: GithubPerson | null; at: number; text: string }
export type GithubCheck = { name: string; state: GithubCheckState; url: string | null }
export type GithubFile = { path: string; status: 'added' | 'modified' | 'removed' | 'renamed' | 'other'; additions: number; deletions: number }
export type GithubReview = { author: GithubPerson | null; state: 'approved' | 'changes_requested' | 'commented' | 'dismissed' | 'pending'; at: number }

// files en çok 300; fazlası filesTruncated. behindBase taban dalın kaç commit gerisinde olduğu, bilinmiyorsa null
export type GithubPrDetail = GithubItem & {
  body: string
  baseRef: string
  headRef: string
  behindBase: number | null
  mergeMethods: GithubMergeMethod[]
  checks: GithubCheck[]
  files: GithubFile[]
  filesTruncated: boolean
  reviews: GithubReview[]
  timeline: GithubTimelineEntry[]
}

export type GithubIssueDetail = GithubItem & { body: string; state: 'open' | 'closed'; timeline: GithubTimelineEntry[] }

// date YYYY-MM-DD; level GitHub katkı takvimindeki yoğunluk; streak bugüne kadar kesintisiz gün. repos: en çok 10 deponun
// son 14 günlük commit sayısı (eskiden yeniye, katkısız gün 0). prs ve reviews: son bir yılın en çok 100 kaydı, tarih sıralı;
// firstReviewAt PR'ın ilk incelemesi, yoksa null
export type GithubContributions = {
  total: number
  days: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[]
  streak: number
  repos: { repo: string; days: { date: string; count: number }[] }[]
  prs: { ref: GithubRef; title: string; createdAt: number; mergedAt: number | null; firstReviewAt: number | null }[]
  reviews: { ref: GithubRef; title: string; at: number }[]
}

// access eklentiye verilen izin; rate bilinen oran kovalarından (core, graphql) oranca en dar olanı (reset epoch saniye)
export type GithubStatus = {
  connected: boolean
  login: string | null
  // Hesabın avatarı: host'un indirip doğruladığı data URL (yoksa null)
  avatar: string | null
  problem: GithubProblem
  access: GithubAccess | null
  rate: { remaining: number; reset: number } | null
}

// ai.complete hataları Error('ai:<kod>'): invalid (istem boş ya da büyük), gesture (yeni panel girdisi yok), rate_limit
// (dakikada 3), busy (önceki istek sürüyor), no_project (açık proje yok), no_account (Claude hesabı yok), spend_limit
// (harcama sınırı), no_model (uygun model yok), unsupported (hesap türü otomasyona kapalı), failed (diğer)
export type AiErrorCode = 'invalid' | 'gesture' | 'rate_limit' | 'busy' | 'no_project' | 'no_account' | 'spend_limit' | 'no_model' | 'unsupported' | 'failed'
// docker.request hataları Error('docker:<kod>'): forbidden (izinsiz yol), unavailable (Docker yok), timeout, too_large, busy (eşzamanlı istek sınırı),
// failed (diğer)
export type DockerErrorCode = 'forbidden' | 'unavailable' | 'timeout' | 'too_large' | 'busy' | 'failed'

// Hatalar Error('github:<kod>') olarak gelir
export type GithubErrorCode = 'not_connected' | 'auth' | 'scope' | 'forbidden' | 'not_found' | 'rate_limit' | 'network' | 'invalid' | 'conflict' | 'cancelled' | 'busy' | 'gesture'

// Eklentinin host betiğinde ve panelinde window.ideagent olarak gelen API
export interface IdeagentPluginApi {
  readonly apiVersion: 1
  commands: { on(id: string, handler: () => void | Promise<void>): () => void }
  status: { set(id: string, item: { text: string; tone?: StatusTone }): Promise<void> }
  // Ray öğesinin rozeti (yalnız manifestte railPanel olan eklenti, değilse "izin yok"); 0 ya da null gizler, 0-9999 dışı ya
  // da tam sayı olmayan reddedilir. Rayda 99 üstü "99+" görünür; süreç durunca silinir
  ui: { setBadge(count: number | null): Promise<void> }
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
  // olmalı; eklenti başına dakikada en çok 3 çağrı, istem en çok 128 KB. Hatalar Error('ai:<kod>') (AiErrorCode) ya da
  // izin yoksa Error('izin yok'). Dönen metin modelin taslağıdır: kullanıcıya gösterirken AI üretimi olduğunu belirtin
  ai: { complete(prompt: string): Promise<string> }
  // "docker" izni; Docker Engine API: okuma ve var olan konteyneri başlat/durdur/yeniden başlat, gövdesiz. Hatalar
  // Error('docker:<kod>') (DockerErrorCode) ya da izin yoksa Error('izin yok')
  docker: { request(method: 'GET' | 'POST', path: string): Promise<{ status: number; body: string }> }
  // "github" izni; bağlı hesapla, token eklentiye verilmez, istekleri host kurar. Okuma 60 sn önbellekli, force 10 sn'de
  // bir; eklenti başına dakikada 30 okuma birimi (önbellekten dönüş 1, ağdan pr() 7, diğerleri 1). Oran kovasının kalanı
  // sınırının %10'unun altındaysa ya da tüm eklentilerin saatlik ortak bütçesi (sınırın %20'si) dolduysa yalnız önbellek,
  // önbellek yoksa github:rate_limit. Detay ve yazma yalnız son 24 saatte bu eklentiye listelenmiş öğe için (yoksa
  // github:not_found). Yazmalar 'write' ister, paneldeki tıklama ya da Enter'dan sonraki 10 sn içinde olmalı (girdi başına
  // tek yazma), host onay penceresi açar (Vazgeç: github:cancelled); sıralı yürür (github:busy), dakikada en çok 6. Gövde en
  // çok 2000 karakter, 40 satır (art arda en çok iki boş satır) ve onayda tamamı gösterilir; kontrol karakteri, görünmez ya da yön değiştiren karakter ve HTML yorumu
  // (<!-- -->) taşıyamaz (github:invalid). Onay beklerken hesap değişirse github:auth. createBranch yalnız açık issue'da
  // (PR'da github:invalid), varsayılan dalın ucundan issue'ya bağlı dal açar; ad ASCII harf, rakam ve . _ / - ile en çok
  // 100 karakter, '..' ve '//' taşımaz, '-' ya da '/' ile başlamaz, '/' ya da '.' ile bitmez; hiçbir bölümü '.' ile başlayıp
  // '.lock' ile bitmez, HEAD ya da refs/ ile başlayan ad olmaz (github:invalid). Dal zaten varsa github:conflict
  // Yazmalar da saatlik ortak bütçeye sayılır (doluysa onay açılmadan github:rate_limit).
  // Güvenlik: GitHub'dan gelen her metin (başlık, gövde, yorum, etiket, dal ve kişi adı) herkesin yazabildiği güvenilmeyen
  // veridir; panelde HTML olarak basmayın (innerHTML'e kaçışsız koymayın), textContent ya da kaçışlı metin kullanın. Panel
  // sayfaları host'un katı CSP'siyle açılır (satır içi betik, ağ ve çerçeve kapalı); kendi sayfanıza
  // require-trusted-types-for 'script' eklemeniz önerilir. checks[].url yalnız GitHub web origin'indeki adrestir
  github: {
    status(): Promise<GithubStatus>
    list(kind: GithubListKind, opts?: { cursor?: string; owner?: string; repo?: string; force?: boolean }): Promise<GithubPage<GithubItem>>
    notifications(opts?: { cursor?: string; all?: boolean; force?: boolean }): Promise<GithubPage<GithubNotification>>
    pr(ref: GithubRef, opts?: { force?: boolean }): Promise<GithubPrDetail>
    issue(ref: GithubRef, opts?: { force?: boolean }): Promise<GithubIssueDetail>
    contributions(opts?: { force?: boolean }): Promise<GithubContributions>
    approve(ref: GithubRef, body?: string): Promise<void>
    requestChanges(ref: GithubRef, body: string): Promise<void>
    comment(ref: GithubRef, body: string): Promise<void>
    merge(ref: GithubRef, method: GithubMergeMethod): Promise<void>
    close(ref: GithubRef): Promise<void>
    updateBranch(ref: GithubRef): Promise<void>
    createBranch(ref: GithubRef, name: string): Promise<{ name: string }>
  }
  // "github" izni (openLocal ve openWeb için okuma yeter); yalnız son 24 saatte listelenmiş öğe, paneldeki tıklama ya da Enter'dan sonraki 10 sn içinde
  // (girdi başına tek eylem, yazmalarla ortak), dakikada en çok 6. openLocal: öğenin deposu, uzak adresi aynı "sahip/ad" olan
  // projede açılır ve görünüm chat'e geçer (PR'da dal checkout edilmez); eşleşen proje yoksa Repo Klonla slug'ı dolu açılır.
  // draftChat: eşleşen projede yeni chat açar, prompt composer'a taslak yazılır, asla gönderilmez; proje yoksa openLocal
  // gibi. github 'write' izni ister (okuma izniyle 'izin yok'). prompt en çok 8000 karakter ve 200 satır; görünmez karakter,
  // denetim karakteri ve art arda boş satır yok (github:invalid). Proje yolu eklentiye dönmez
  // openWeb: öğenin GitHub sayfası varsayılan tarayıcıda (adres host'ta kurulur, eklenti URL veremez)
  desk: {
    openLocal(ref: GithubRef): Promise<void>
    draftChat(ref: GithubRef, prompt: string): Promise<void>
    openWeb(ref: GithubRef): Promise<void>
  }
}
