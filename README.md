# MABO — GitHub Pages + GitHub Token Admin

Bu sürüm Cloudflare Worker veya harici sunucu kullanmaz. Ana site GitHub Pages üzerinde, yönetim paneli `admin.html` ve `admin-pat.js` ile statik olarak çalışır.

## GitHub'a yükleme
1. ZIP'i açın ve içindeki tüm dosya/klasörleri deponun köküne yükleyin. `index.html`, `admin.html`, `admin-pat.js`, `songs.json` kökte olmalıdır.
2. GitHub → Settings → Pages → Deploy from a branch → `main` → `/(root)` seçin.
3. Ana sayfadaki `ADMIN ↗` butonu `admin.html` sayfasını açar.

## Admin erişimi
1. GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
2. Resource owner olarak kendi hesabınızı, Repository access olarak yalnızca MABO deposunu seçin.
3. Repository permissions altında **Contents: Read and write** verin. Başka izin vermeyin.
4. Token'ı admin giriş ekranına girin. Kullanıcı adı ve depo adını doğrulayın.
5. Token yalnızca o sekmenin `sessionStorage` alanında tutulur; sayfa kapanınca silinir. Token'ı kimseyle paylaşmayın.

## Yayın ekleme
Başlık, tarih, açıklama ve YouTube/Spotify/Apple Music bağlantılarını girin. Kaydetme işlemi GitHub API üzerinden `songs.json` dosyasına commit oluşturur. YouTube küçük resmi video ID'sinden otomatik türetilir. Spotify bağlantısı kaydedilir; Spotify oynatıcısı ana sitede embed olarak kullanılabilir.

## Önemli sınırlamalar ve güvenlik
- Bu statik token yaklaşımında token tarayıcıdan GitHub API'ye gönderilir. Yalnızca tek depoya erişen, minimum yetkili Fine-grained token kullanın; ortak bilgisayarda kullanmayın ve işiniz bitince Çıkış yapın.
- Token bir XSS açığı olan sayfada ele geçirilebilir; bu nedenle üçüncü taraf script eklemeyin. Daha güçlü güvenlik gereken kullanımda sunucu tarafı OAuth/Worker gerekir.
- YouTube thumbnail adresi otomatik oluşturulur. Spotify'ın kapak görselini herkese açık oEmbed uç noktasından her tarayıcıda güvenilir biçimde çekmek garanti değildir; bu sürüm Spotify linkini saklar ve YouTube kapağı varsa onu tercih eder.
- GitHub Pages değişiklikleri birkaç dakika gecikmeli yayınlayabilir.
- GitHub Pages depo ayarlarında `/(root)` seçilmelidir.
