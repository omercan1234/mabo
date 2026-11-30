# MABO — Website + Admin

Bu depo GitHub'a doğrudan yüklenebilecek şekilde düzenlenmiştir.

- `index.html`, `songs.json`, `images/`: GitHub Pages üzerinde yayınlanan ana site.
- `admin/`: GitHub OAuth ile korunan Cloudflare Worker yönetim paneli.

## 1) GitHub'a yükleme ve siteyi yayınlama

1. GitHub'da `mabo` adında bir depo oluşturun (mevcut deponuz varsa onu kullanabilirsiniz).
2. Bu ZIP'in içindeki **tüm dosya ve klasörleri** depo köküne yükleyin. `index.html` doğrudan deponun en üst seviyesinde bulunmalıdır; `site/` klasörü oluşturmayın.
3. Depoda **Settings → Pages → Build and deployment** bölümünü açın.
4. **Deploy from a branch** seçin; Branch: `main`, Folder: `/ (root)` seçip kaydedin.
5. Birkaç dakika sonra GitHub Pages adresiniz yayınlanır.

> Depo adı veya GitHub kullanıcı adınız `mabo` / `omercan1234` değilse `admin/wrangler.jsonc` içindeki `GH_OWNER`, `GH_REPO`, `GH_BRANCH` ve `ALLOWED_LOGIN` değerlerini kendi bilgilerinize göre değiştirin.

## 2) Admin panelini etkinleştirme (ayrı Cloudflare kurulumu gerekir)

GitHub Pages statik siteyi yayınlar; admin panelinin güvenli giriş ve GitHub'a kayıt yapma bölümü Cloudflare Worker olarak ayrıca dağıtılmalıdır. Sadece bu depoyu GitHub'a yüklemek admin sunucusunu otomatik kurmaz.

### GitHub OAuth App

GitHub → Settings → Developer settings → OAuth Apps → New OAuth App:

- Application name: `MABO Admin`
- Homepage URL: `https://mabo-admin.omercan1234.workers.dev`
- Authorization callback URL: `https://mabo-admin.omercan1234.workers.dev/auth/callback`

OAuth App'ten Client ID ve Client Secret alın. Worker adresiniz farklıysa aşağıdaki URL'leri de o adresle değiştirin.

### Cloudflare Worker

Bilgisayarınızda Node.js kurulu olmalı. Terminal/PowerShell'de:

```bash
cd admin
npm install
npx wrangler login
npx wrangler kv namespace create SESSIONS
```

Son komutun verdiği namespace ID'yi `admin/wrangler.jsonc` içindeki `KV_NAMESPACE_ID` yerine yazın. `GH_OWNER`, `GH_REPO`, `GH_BRANCH` ve `ALLOWED_LOGIN` alanlarını kontrol edin. Ardından:

```bash
npx wrangler secret put GH_CLIENT_ID
npx wrangler secret put GH_CLIENT_SECRET
npx wrangler deploy
```

İstendiğinde OAuth App Client ID ve Client Secret değerlerini girin. Dağıtım sonunda verilen Worker adresini `index.html` içindeki `ADMIN ↗` bağlantısına ve GitHub OAuth App URL'lerine yazın.

GitHub hesabınızın hedef depoda yazma yetkisi olmalıdır. Admin oturum açma izni `ALLOWED_LOGIN` ile sınırlandırılır.

## 3) Yayınları yönetme

Ana sayfadaki `ADMIN ↗` bağlantısından Worker paneline gidin ve yetkili GitHub hesabınızla giriş yapın. Eklenen/düzenlenen/silinen yayınlar depodaki `songs.json` dosyasına; kapaklar `images/album-covers/` klasörüne kaydedilir. GitHub Pages güncellemesi birkaç dakika sürebilir.

## Güvenlik

- `GH_CLIENT_SECRET` değerini hiçbir zaman GitHub deposuna, `index.html` dosyasına veya başka bir herkese açık dosyaya koymayın. Yalnızca `wrangler secret put` komutuyla tanımlayın.
- `ALLOWED_LOGIN` alanını yalnızca sizin GitHub kullanıcı adınız yapın.
- `KV_NAMESPACE_ID` yerine gerçek KV namespace ID yazılmadan Worker dağıtımı tamamlanmaz.
