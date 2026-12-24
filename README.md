# YourForgottenList

**Canlı site:** https://muhammedziyakesikkaya.github.io/yourforgottenlist/
**GitHub deposu:** https://github.com/MuhammedZiyaKesikkaya/yourforgottenlist

CEN303 Web Mobil Programlama dersi final projesi. Yalnızca HTML, CSS ve saf JavaScript ile yazılmış statik bir sitedir; hiçbir kütüphane veya framework kullanılmamıştır.

## Projenin amacı

Film, kitap, oyun, podcast gibi medya ürünlerine erişim çok kolaylaştı. Buna karşın "sonra bakarım" diyerek biriktirilen listeler uzuyor ve kimse onlara bakmıyor. YourForgottenList bu "daha sonra" listesini tek yerde tutar ve her kaydın **kaç gündür listede beklediğini** gösterir. Kullanıcı bir kaydı "tükettim" diye işaretleyip puanladığında, beğendiyse (4 ve 5 puan) **kendi bekleyen listesinden** bir sonraki öneri verilir. Dışarıdan öneri gelmediği için liste şişmez ve medya tüketimi bilinçli kalır.

Liste yalnızca film ve kitapla sınırlı değildir. Kullanıcı hazır türlerden seçebilir ya da kendi türünü ekleyebilir.

## Çalıştırma

Site `data.json` dosyasını `fetch` ile okuduğu için dosyaya çift tıklayarak açılırsa çalışmaz. Yerelde VS Code **Live Server** eklentisiyle açılmalıdır (`index.html` > sağ tık > Open with Live Server). Canlı sitede ek bir işlem gerekmez.

## Sayfalar

| Sayfa | Açıklama |
|---|---|
| `index.html` | Ana sayfa. Projenin tanıtımı, "Nasıl çalışır?" kartları ve listeden canlı özet (bekleyen sayısı, tüketilen sayısı, en uzun bekleyen kayıt). |
| `liste.html` | Listem. Kayıt ekleme formu, arama ve tür filtresi, bekleyen ve tüketilen kayıtlar, "Tükettim" ile puanlama, silme ve öneri paneli. |
| `iletisim.html` | İletişim formu. Doğrulama, karakter sayacı ve taslak kaydı. Statik sitede sunucu olmadığı için mesaj gönderilmez, bu tarayıcının `localStorage`'ında saklanır. |

## Gereksinimlerin karşılandığı yerler

### HTML

| Gereksinim | Karşılandığı yer |
|---|---|
| En az 3 sayfa, ortak menü | `index.html`, `liste.html`, `iletisim.html` (her birinde `<header>` içindeki `<nav>`) |
| Anlamsal etiketler | Üç sayfada da `header`, `nav`, `main`, `section`, `article`, `footer` |
| Meta viewport | Üç sayfanın `<head>` bölümü |
| Doğrulama nitelikli form | `liste.html` içindeki `#add-form` ve `iletisim.html` içindeki `#contact-form` (`required`, `minlength`, `maxlength`, `type="email"`) |
| Görselde anlamlı `alt` | Üç sayfanın başlığındaki logo (`img/logo.svg`, `alt="YourForgottenList logosu: yırtık ve buruşmuş bir kâğıt"`) |

### CSS (`css/style.css`)

| Gereksinim | Karşılandığı yer |
|---|---|
| Tek harici stil dosyası | `css/style.css` |
| CSS değişkenleri | `css/style.css`, 6-44. satırlar (`:root`) |
| Flexbox | `css/style.css`, 122-130 (üst menü), 177-179 (açık menü), 392-399 (etiketler), 415-420 (kart düğmeleri) |
| Grid | `css/style.css`, 228-232 (`.card-grid`), 460-465 (`.filter-section`) |
| En az 2 kırılma noktası | `css/style.css`, 670 (`min-width: 768px`) ve 707 (`min-width: 1024px`) |
| Mobilde açılıp kapanan menü | `css/style.css`, 151-165 (menü düğmesi), 168-179 (`.nav-list` ve `.nav-list.open`), 671-673 (geniş ekranda düğme gizlenir); `js/main.js`, 6-11 |
| `transition` | `css/style.css`, 41 (`--transition`), 159, 216, 246, 262 |
| `:hover` | `css/style.css`, 162 (menü düğmesi), 191, 219 (kart), 249 (düğme), 439 |
| `:focus` / `:focus-visible` | `css/style.css`, 104-108, 525-531 (form alanları) |
| Cam efekti (`backdrop-filter`) | `css/style.css`, 208-217 (`.card`), 355-363 (`.status-message`) |
| Ahşap çerçeve (`border-image`) | `css/style.css`, 275-284 |

### JavaScript: DOM ve olaylar

| Gereksinim | Karşılandığı yer |
|---|---|
| Harici `.js`, satır içi olay yok | `js/main.js`, `js/index.js`, `js/liste.js`, `js/iletisim.js` |
| `addEventListener` ile en az 3 farklı olay | `click`: `js/main.js` 11 ve 14, `js/liste.js` 309 ve 578. `submit`: `js/liste.js` 563, `js/iletisim.js` 149. `input`: `js/liste.js` 568 ve 573, `js/iletisim.js` 153. `change`: `js/liste.js` 564 ve 574 |
| Diziden `createElement` ile öğe üretme | `js/liste.js`, 252-324 (`createCard`); `js/index.js`, 38-59 (`createStatCard`) |
| Arama ve filtreleme | `js/liste.js`, 327-336 (`matchesFilters`), 339-375 (`renderList`), 573-574 (olaylar) |
| `classList` ile görünüm değiştirme | `js/main.js`, 7 ve 16; `js/liste.js`, 98 (`toggle`), 254, 271; `js/iletisim.js`, 33 ve 39 |

### JavaScript: veri

| Gereksinim | Karşılandığı yer |
|---|---|
| `fetch` ve `async/await` | `js/liste.js`, 64-70 (`loadData`) ve 587-612 (`init`); `js/index.js`, 17-24 ve 94-104 |
| Yükleniyor ve hata durumu | `js/liste.js`, 588 ("Yükleniyor...") ve 609-611 (`catch`); `js/index.js`, 100-103 |
| `localStorage` | `js/liste.js`, 50-61 (okuma/yazma), 193, 228, 524, 542, 599 (kayıtlar ve özel türler); `js/iletisim.js`, 18-28, 100-117 (taslak), 136-138 (mesajlar); `js/index.js`, 9-15 |

### JavaScript: form

| Gereksinim | Karşılandığı yer |
|---|---|
| `preventDefault` ile doğrulama | `js/liste.js`, 516 (`handleSubmit`), 439-503 (`validateForm`), 210 (puan formu); `js/iletisim.js`, 130 ve 50-93 |
| Hata mesajı alanın yanında | `js/liste.js`, 419-431 (`setError`, `clearError`); `js/iletisim.js`, 31-41 (`aria-describedby` ile ilgili alanın altındaki `.field-error`) |
| Başarılı gönderimde geri bildirim | `js/liste.js`, 506-513 ve 547; `js/iletisim.js`, 120-127 ve 145 |

### Güvenli kodlama

| Gereksinim | Karşılandığı yer |
|---|---|
| Kullanıcı girdisi `textContent` ile yazılır, `innerHTML` kullanılmaz | `js/liste.js`, 257, 261, 269, 278, 287, 296 (kart içeriği); `js/iletisim.js`, 145; `js/index.js`, 43, 47, 54. Projede hiç `innerHTML` yoktur. |
| API anahtarı yok | Dış API kullanılmaz, yalnızca `data.json` okunur. |

### Öne çıkan özellikler (öneri algoritması ve tarih hesabı)

| Özellik | Karşılandığı yer |
|---|---|
| Öneri algoritması (ortak etiket x 3 + aynı tür x 2 + bekleme süresi, en fazla 6) | `js/liste.js`, 117-134 (`scoreCandidate`), 137-146 (`recommendNext`), 149-159 (`describeReason`) |
| "Kaç gündür listede" hesabı | `js/liste.js`, 80-94 (`daysSince`, `describeWait`); `js/index.js`, 27-36 |
| Puanlama penceresi (`<dialog>`) | `js/liste.js`, 198-249 |

## Kullanılan veri kaynağı

Dış bir API kullanılmamıştır. Veri kaynağı projedeki `data.json` dosyasıdır ve iki bölümden oluşur:

- `types`: Formdaki hazır tür listesi (Film, Kitap, Dizi, Oyun, Podcast, Makale)
- `sampleItems`: İlk ziyarette boş ekran yerine gösterilen 7 örnek kayıt

`data.json`, `fetch` ve `async/await` ile okunur (`js/liste.js`, 64-70). Sonrasında kullanıcının kayıtları, eklediği yeni türler, iletişim taslağı ve mesajları tarayıcının `localStorage`'ında yaşar. Tarayıcı verisi temizlenirse örnek kayıtlar yeniden yüklenir.

## Ekran görüntüleri

### Ana sayfa
| Masaüstü | Telefon |
|---|---|
| ![Ana sayfa masaüstü](ekranGoruntuleri/anaSayfaMasaustu.jpeg) | ![Ana sayfa telefon](ekranGoruntuleri/anaSayfaMobil.jpeg) |

### Listem
| Masaüstü | Telefon |
|---|---|
| ![Listem masaüstü](ekranGoruntuleri/listemMasaustu.jpeg) | ![Listem telefon](ekranGoruntuleri/listemMobil.jpeg) |

### İletişim
| Masaüstü | Telefon |
|---|---|
| ![İletişim masaüstü](ekranGoruntuleri/iletisimMasaustu.jpeg) | ![İletişim telefon](ekranGoruntuleri/iletisimMobil.jpeg) |

## Bilinen sınırlamalar

- İletişim formu bir sunucuya mesaj göndermez. Statik sitede sunucu olmadığı için mesajlar yalnızca kullanıcının tarayıcısında saklanır.
- Veriler `localStorage`'da tutulduğu için farklı tarayıcı ve cihazlar arasında paylaşılmaz.
- `daysSince` fonksiyonu `js/liste.js` ve `js/index.js` içinde tekrar eder. Modül kullanılmadığı için sade tutuldu, ileride ortak bir dosyaya alınabilir.

## Yapay zekâ kullanımı beyanı

Bu projede yapay zekâ aracı olarak **Claude** (Anthropic) kullanılmıştır. Kodun büyük bölümü Claude ile birlikte, adım adım yazılmış; her parçayı çalıştırıp test ettim ve kod açıklamalarını inceledim. Görsel kimliğe (tahta teması, renkler, yazı tipleri, görseller) ben karar verdim.

- Proje iskeleti (HTML, CSS, JS), ortak menü ve mobil menü Claude ile birlikte hazırlandı.
- Veri modeli (`data.json` yapısı) Claude ile birlikte tasarlandı.
- Liste sayfasının JavaScript kodu (`fetch`, `localStorage`, dinamik kart oluşturma) Claude ile birlikte yazıldı.
- Ekleme formu ve JavaScript doğrulama kodu Claude ile birlikte yazıldı.
- Arama, filtreleme ve silme özellikleri Claude ile birlikte yazıldı.
- "Tükettim" akışı, puanlama penceresi ve öneri algoritması (etiket, tür ve bekleme süresine göre puanlama) Claude ile birlikte tasarlandı ve yazıldı.
- İletişim formu (JavaScript doğrulama, karakter sayacı, taslak kaydı) Claude ile birlikte yazıldı.
- Ana sayfadaki canlı özet kartları (`js/index.js`) Claude ile birlikte yazıldı.
- Kara tahta temasının CSS'i (ahşap çerçeveler, cam efekti, renk değişkenleri) Claude ile birlikte yazıldı; görselleri ve yazı tiplerini ben seçtim.
- Logo ve favicon (`img/logo.svg`, `img/favicon.svg`) Claude ile birlikte tasarlandı.
- Bu README Claude ile birlikte hazırlandı; satır numaraları dosyalardan çıkarıldı.

## Görsel kaynakları

- Tahta arka plan fotoğrafı: rawpixel.com, Magnific (ücretsiz lisans, kaynak gösterildi): https://www.magnific.com/free-photo/solid-painted-concrete-wall-textured-backdrop_16245979.htm
- Ahşap dokusu: ambientCG (CC0): https://ambientcg.com
- Yazı tipleri: Caveat ve Nunito (Google Fonts)
- Logo ve favicon (`img/logo.svg`, `img/favicon.svg`): Claude ile birlikte tasarlandı (SVG kodu).