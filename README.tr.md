# ideagent

Claude ve Codex ajanları için macOS editörü. Ajanları her projede kendi hesabıyla çalıştırın, izleyin, onaylayın.

Bu repo eklenti ve tema SDK'sını (`@ideagent/api`), örnekleri, dokümanları ve sürüm indirmelerini içerir. Uygulamanın kendisi kapalı kaynaktır.

English: [README.md](README.md)

## Kurulum

Apple silicon işlemcili bir Mac gerekir.

1. Son DMG dosyasını [Releases](https://github.com/denizbarish/ideagent/releases) sayfasından indirin.
2. DMG dosyasını açın, ideagent'ı Applications klasörüne sürükleyin.
3. ideagent'ı açın. İlk açılışta uyarı çıkınca Sistem Ayarları > Gizlilik ve Güvenlik bölümünde **Yine de Aç**'a tıklayın.
4. ideagent'ı tekrar açın.

## Eklentiler ve Temalar

```sh
npm install @ideagent/api
```

Paket `window.ideagent` tiplerini ve manifest ile tema doğrulayıcılarını verir.

```ts
import { parseManifest, parseTheme } from '@ideagent/api'
import '@ideagent/api/global'
```

- Rehber: [docs/eklenti-rehberi.md](docs/eklenti-rehberi.md) ([English](docs/plugin-guide.md))
- Örnekler: [packages/api/examples](packages/api/examples)

Geliştirdiğiniz eklentiyi kurmak için ideagent'ta **Ayarlar** > **Eklentiler** bölümünde **Klasörden Yükle**'ye tıklayın.

## Eklenti Kataloğu

Uygulama içi katalogdaki eklentileri ideagent ekibi yayınlar. Başvurmak için [Plugin Submission](https://github.com/denizbarish/ideagent/issues/new?template=plugin-submission.yml) şablonuyla bir issue açın.

## Hatalar

Hataları [Bug Report](https://github.com/denizbarish/ideagent/issues/new?template=bug.yml) şablonuyla bildirin.

## Lisans

Bu repodaki SDK, örnekler ve dokümanlar [MIT](LICENSE) lisanslıdır.
