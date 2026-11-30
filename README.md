# MABO — kurulum

İki klasör var:
- `site/`  → GitHub deposuna (mabo) yüklenecek herkese açık site
- `admin/` → Cloudflare Worker (yönetici paneli)

## 1. Site
1. GitHub'da `mabo` (Public) deposu aç, `site/` içindeki her şeyi deponun köküne yükle.
2. Settings → Pages → Deploy from a branch → main / (root).

## 2. GitHub App (MABO Admin)
- Repository permissions: Contents = Read and write (Metadata otomatik read-only)
- Request user authorization (OAuth) açık, Webhook kapalı
- Callback URL: https://mabo-admin.KULLANICIADI.workers.dev/auth/callback
- Oluşturduktan sonra "Install App" ile SADECE `mabo` deposuna kur (bu adım şart).
- Client ID ve Client Secret'ı al.

## 3. Worker
```bash
cd admin
npm install
npx wrangler login
npx wrangler kv namespace create SESSIONS     # çıkan id'yi wrangler.jsonc içindeki KV_NAMESPACE_ID yerine yaz
# wrangler.jsonc: GITHUB_KULLANICI_ADIN yazan iki yeri kendi kullanıcı adınla değiştir
npx wrangler secret put GH_CLIENT_ID
npx wrangler secret put GH_CLIENT_SECRET
npx wrangler deploy
```
Panel: https://mabo-admin.KULLANICIADI.workers.dev  (GitHub ile giriş → yeni şarkı + kapak → Kaydet)

Kaydedilen şarkı `songs.json`'a commit olur; GitHub Pages 1-2 dakikada yayınlar.
Silinen şarkının kapak dosyası depoda kalır (istersen elle silebilirsin).
