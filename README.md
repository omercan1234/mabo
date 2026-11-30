# MABO — GitHub Pages

## ÖNEMLİ: Dosyaları doğru yere yükleme
Bu ZIP'i açın. ZIP'in içindeki `index.html`, `admin.html`, `admin-pat.js`, `songs.json`, `.nojekyll` ve `images` klasörünü GitHub deposunun **ana dizinine (root)** yükleyin. `MABO-GitHub-Token-Admin` adında bir klasör oluşturup onun içine yüklemeyin.

Depo kökünde şu yapı görünmeli:

```
index.html
admin.html
admin-pat.js
songs.json
.nojekyll
images/
```

## GitHub Pages'i etkinleştirme
1. Depoda **Settings → Pages** bölümünü açın.
2. **Build and deployment → Deploy from a branch** seçin.
3. Branch: `main`, Folder: `/(root)` seçip **Save** deyin.
4. Actions sekmesinde Pages dağıtımının tamamlanmasını bekleyin.
5. Site adresini depodaki **Settings → Pages** bölümünde gösterilen URL'den açın.

`https://KULLANICI.github.io/` yalnızca deponun adı `KULLANICI.github.io` ise kullanılır. Diğer depolar genellikle `https://KULLANICI.github.io/DEPO-ADI/` adresinde yayınlanır.

## Admin
Ana sayfadaki **ADMIN ↗** bağlantısı `admin.html` dosyasını açar. Admin ekranında GitHub kullanıcı adını, gerçek depo adını ve Fine-grained Personal Access Token'ı girin.

Token ayarı: Resource owner = kendi hesabınız; Repository access = yalnızca MABO deposu; Repository permissions → Contents = Read and write. Token'ı hiçbir dosyaya veya sohbete yapıştırmayın.

Admin, GitHub API üzerinden kökteki `songs.json` dosyasını günceller. YouTube küçük resmi video bağlantısından türetilir. Spotify/Apple Music bağlantıları saklanır; bu bağlantılardan kapak görseli çekilmesi garanti değildir.

## 404 çözümü
- Ana sayfa 404 ise Pages ayarının `main` + `/(root)` olduğundan emin olun ve dağıtımın tamamlanmasını bekleyin.
- Admin 404 ise `admin.html` dosyasının depo kökünde olduğuna bakın; adresin sonuna `/admin.html` ekleyerek deneyin.
- Proje deposunda URL'ye depo adı eklenir: `https://KULLANICI.github.io/DEPO-ADI/admin.html`.

Bu proje harici sunucu veya Cloudflare Worker kullanmaz. GitHub Pages statiktir; token tarayıcıdan doğrudan GitHub API'ye gider. Yalnızca bu depoya yetkili Fine-grained token kullanın, ortak cihazlarda oturumu açık bırakmayın.
