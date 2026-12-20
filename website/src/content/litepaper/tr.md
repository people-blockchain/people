---
title: "People Blockchain — özet belge"
description: "Herbir kullanıcının doğrulanmış bir gerçek kişi olduğu blokzincir. İnsanların sahip olduğu, VC'lerin değil."
slug: /özet belge
version: "1.0"
date: 2026-10
status: public-draft
---

# People Blockchain — özet belge

> **Herbir kullanıcının doğrulanmış bir gerçek kişi olduğu blokzincir.**
> **İnsanların sahip olduğu, VC'lerin değil.**

*v1.0 · Ekim 2026 · Rakamlar ön niteliktedir ve topluluk yönetişimine tabidir. Bu belgede hiçbir şey gelir vaadi değildir.*

---

## Bir bakışta

| | |
|---|---|
| Arz | **1.000.000.000 PPL**, sabit |
| Başlatılan her jeton | **%10 garanti** (toplamda **%27'ye kadar**) |
| Yakılan ağ ücretleri | **%0** — her ücret paylaşılır |
| Ödül kazanan | **Doğrulanmış insanlar** (Telegram telefon veya Human Passport) |
| Finansman | **Kendi finansmanı.** VC yok. Yatırımcı tahsisi yok. |
| Bugün ağ | Halka açık **Mainnet Beta** — Cosmos EVM, zincir kimliği `people_97401-1` / EVM `97401` |

---

## 1. Sorun

**Kripto içeridekiler için inşa edildi.** Çoğu zincir, kodu okuyabildiğinizi, tohum ifadelerini yönetebileceğinizi ve dolandırıcılığı kendi başınıza tespit edebileceğinizi varsayar.

**Botlar ödülleri alır.** dağıtım ve ödül programları komut dosyaları ve sahte hesaplarla çiftçilik yapılır. Gerçek insanlar çok az bir pay alır.

**Başlatmalar balinalara uygun.** Özel turlar ve içerideki tahsisler, topluluğun genellikle son gelmesini ve en yüksek fiyatı ödemesini ifade eder.

## 2. Bizim cevabımız

**Sıradan insanlar için bir blokzincir.** Bir telefon veya tarayıcı yeterlidir. Bir jeton başlatın, kulüp kartları basın veya bir fikir için para toplayın — kod değil, bir formla.

**Botlar değil, doğrulanmış insanlar.** Ödüller, ücretsiz bir insan kontrolünü geçen hesaplara gider. Bir kişi, bir hesap. Kayıt tek başına hiçbir şey kazanmaz.

**Her yeni tokenin %10'u topluluk havuzuna gider — garanti.** Lansmanda kurucu, satılmayan eğri artığını (~17%'ye kadar) yakmak yerine havuza gönderebilir — toplamda %27'ye kadar. Protokole gömülü; bir gönderide vaat değil. PEOPLE zaman kilidi yönetir; doğrulanmış kişilere zamanla ödenir — anında değil, getiri vaadi değil. Ağ ücretleriyle karışmaz.

---

## 3. Ürün

Kod olmadan yapabileceğiniz şeyler:

| Araç | Ne yaptığı | Durum |
|---|---|---|
| **Kod gerektirmeyen tokenler** | Ad, işaret, görüntü, arz. jeton kendi fiyat eğrisinde canlı yayına gider; ilk ticaret fiyatı belirler. Arzın %10'u lansmanda jeton'ın topluluk havuzuna gider (yaratıcı seçerse eğriden satılmayan artıklardan ~%17'ye kadar daha); yaratıcının payı 180 gün içinde hak edilir. | Mainnet Beta'da canlı |
| **NFT kulüp kartları** | Bir kulüp, kafe veya topluluk için üyelik kartları — üye başına bir tane, yüklediğiniz veya oluşturduğunuz bir görüntüyle. | Mainnet Beta'da canlı |
| **Fon toplama** | İncelenen sözleşme şablonlarıyla bir proje için destek toplayın: emanet, hak ediş, jeton ağırlıklı oylama. Topluluğunuz eğride satın alır, bu nedenle talep fiyatı belirler — özel bir tur değil. | Mainnet Beta'da canlı |
| **Yapay zeka sözleşmeleri** | Bir akıllı sözleşmeyi düz sözcüklerle açıklayın. OpenZeppelin şablonlarından birleştirilir ve dağıtmadan önce sonucu görürsünüz. | Mainnet Beta'da canlı |
| **Topluluk yapay zeka ajanları** | Bir grup için çalışan ajanlar: harcama sınırları, beyaz listeler ve acil durum dondurması olan Safe tabanlı bir topluluk cüzdanı. Parametreler yalnızca jeton oyu tarafından değişir; her işlem gezgin'da görünür. | Mainnet Beta: 1 topluluk ajanı aktif |

---

## 4. Teknoloji

**Cosmos EVM.** People, Cosmos EVM yığınında çalışır: Ethereum uyumlu akıllı sözleşmeler ve Cosmos zincirinde 0x adresleri.

| Parametre | Değer |
|---|---|
| Cosmos zincir kimliği | `people_97401-1` |
| EVM zincir kimliği | `97401` |
| Yerel madeni para | PPL (temel denom `appl`, 18 ondalık) |
| Adres öneki | `people1…` (ve EVM'de aynı hesap olarak `0x…`) |
| Ağ durumu | Halka açık Mainnet Beta yayında; PEOPLE Mainnet Beta 10 Aralık 2026'da açıldı |

**Doğrulayıcılar.** Doğrulayıcılar ağı çalıştırır ve önceden tahsis edilen doğrulayıcı havuzundan artı her ağ ücretinin %30'undan ödeme alırlar. Mainnet Beta doğrulayıcıları yalnızca test için çalışır; doğrulama ve hisse senedi halka açmak daha sonraki bir yol haritası aşamasıdır.

**Doğrulama — bir kişi olduğunuzu gösteren tek bir kontrol.** Ücretsiz, bir kez yapılır:

- **Seviye 1 — Telegram:** Telegram botumuzda telefon numaranızı bir kez paylaşın. Kurucuya bir numara. Temel puanların %50'sini kazanır.
- **Seviye 2 — Human Passport:** Human Passport ile doğrulayın. Temel puanların %100'ünü kazanır.
- **Doğrulama yok, puan yok.** Mainnet Beta'da kurucu puanı yok ve ana ağ'te doğrulama olmadan kişisel PPL ödülleri yok.

---

## 5. jeton ekonomisi

**Sabit arz: 1.000.000.000 PPL.** 1-4. yıllar: %0 enflasyon. 5. yıldan itibaren, herhangi bir yeni emisyon yıllık %2 ile sınırlandırılır ve yalnızca topluluk oyuyla.

### Başlangıç tahsisi

| Kova | Pay | PPL |
|---|---:|---:|
| Topluluk ve ödüller | %35 | 350.000.000 |
| Doğrulayıcılar ve hisse senedi | %20 | 200.000.000 |
| Takım ve kurucular | %15 | 150.000.000 |
| Ekosistem hazinesi (DAO) | %15 | 150.000.000 |
| Topluluk satışı | %10 | 100.000.000 |
| Likidite | %5 | 50.000.000 |

- **Takım ve kurucu hak ediş (%15 arz):** Başlangıçta %0, 6 aylık bekleme süresi, sonra 18 ay doğrusal (toplam 24 ay).
- **Yatırımcı kova yok.** VC veya özel tur tahsisi yoktur.
- **Ödüller mevcut havuzlardan gelir.** Kurucular, ödül'ler, elçiler ve airdroplar yalnızca Topluluk ve ödüller kovası'ndan ödenir. Bunlar için hiçbir yeni madeni para basılmaz.

### Ağ ücreti bölünüşü

Her protokol ücreti, kesirli ücretler dahil, aynı şekilde bölünür:

| Alıcı | Pay |
|---|---:|
| Doğrulayıcılar | %30 |
| Topluluk havuzu | %25 |
| Hazine | %20 |
| Likidite | %10 |
| Büyüme Havuzu | %15 |
| Yakma | %0 |

**Geri alımlar.** Hazine (%20) ve likidite (%10) payları halka açık PPL geri alımları için kullanılır. Hiçbir şey kıtlık çakmak için yakılmaz — ücretler ağa ve insanlarına geri döner.

**jeton başlatma ücreti.** Mainnet Beta'da canlı: kurulu fabrikalar hâlâ sabit bir PPL ücreti almaktadır — bir jeton başlatmak için 1,045005 PPL ve NFT basmak için 2,925 PPL. Onaylanan plan, **jeton lansmanı için 5 USD ve NFT basım için 10 USD** sabit ücret olup PPL, USDT veya USDC ile ödenebilir ve PPL ile TWAP fiyatından ödemede %20 indirim uygulanır. Stabil coin seçeneği ve TWAP indirimi henüz kurulu kodda yoktur. Başlatma ücretlerinin %100'ü halka açık PPL geri alımına gider ve geri alınan PPL, diğer tüm geri alımlarda olduğu gibi hazine çoklu imza'i tarafından 30/25/20/10/15 olarak paylaştırılır.

---

## 6. Milyon Kurucusu

**İlk milyon doğrulanmış kişisinden biri olun.** Kurucu numarası alın, arkadaşlarını davet edin ve ağda gerçek şeyler yaptıklarında puan kazanın.

**Puanlar kayıtlardan değil, gerçek eylemlerden gelir.** Davetlininiz doğrulandıktan, cüzdan oluşturduktan ve en az bir gerçek Mainnet Beta eylemi (takas, likidite havuzu, NFT basımı, jeton başlatması veya yönetim oylaması) yaptıktan sonra sadece davet puanları kazanırsınız. Kayıt tek başına = 0.

**Puanlar PPL'ye nasıl dönüşür:**

> **Puan başına PPL = sezon havuzu ÷ sezon içinde kazanılan tüm puanlar**

- **Sezon 1 havuzu:** Mevcut Milyon Kurucusu havuzundan ödenen 6.000.000 PPL. Yeni madeni para yok. Havuz boşaldığında, program durur.
- **Ödeme:** Hemen %10, kalan %90 52 hafta içinde eşit haftalık dilimler halinde.
- **Anti-çiftçilik:** sadece iki yönlü davet, sezon başına aktif davetlilerde bir ürün sınırlaması ve bot olarak işaretlenen hesaplardan puan geri alma.

*Ön nitelik. Puanlar, puan başına PPL oranı ve sezon bütçesi ana ağ'ten önce değişebilir. Gelir vaadi değildir.*

---

## 7. Yol haritası

| Aşama | Ne olur | Kapı |
|---|---|---|
| **Sezon 0 — Halka açık Mainnet Beta** | Cüzdanlar, doğrulama, jeton başlatmaları, NFT kartları, takaslalar, Milyon Kurucusu puanları. | Şimdi |
| **PEOPLE Mainnet Beta + PPL satışı** | PEOPLE Mainnet Beta 10 Aralık 2026'da açıldı: Base üzerinde USDC veya USDT ile ödeme yaparsınız (PplCurveHub) ve PPL anında PEOPLE Mainnet Beta üzerinde tanımlanır. Yayınlanan parametreler (üstel eğri **$0.005**/PPL'den, eğride **100M PPL**, **$4M** mezuniyet eşiği) `/buy` sayfasında. Kişiler arasındaki transferler yaklaşık 1.000 doğrulanmış katılımcıdan sonra açılır. | Açıldı: 10 Aralık 2026 · Base üzerinde PplCurveHub ve alıcı çoklu imza yayınlandı |
| **Hisse senedi ve doğrulayıcılar** | Hisse senedi ve doğrulayıcı katılımı proje ötesinde açılır. | ana ağ'ten sonra |

Hiçbir tarih vaat edilmez. Her aşama, kapısı karşılandığında başlar.

---

## 8. Takım ve finansman

- **Seçime bağlı olarak anonim.** Küçük bir takım. İşleri, kodu ve kuralları yayınlarız, yüzleri değil.
- **Kendi finansmanı.** VC parası yok. Yatırımcı tahsisleri yok. Özel tur yok.
- **Herkes için aynı kurallar.** Takımın %15'i hak ediş yapılır: başlangıçta %0, 6 aylık bekleme süresi, sonra 18 ay doğrusal (toplam 24 ay). Ağ ücreti bölünüşünde takım satırı yoktur.

---

## 9. Güvenlik


- Yapay zekâ modelleri tarafından incelendi: Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon (proje ekibi çalıştırdı). Bu bir güvenlik denetimi değildir. Henüz harici bir denetim yapılmadı. Bug ödül on every page.
- **Çoklu imza cüzdanları.** Ağ ücreti hazinesi: PEOPLE ağında 2/3 çoklu imza cüzdanı. Satış gelirleri: Base üzerindeki proje çoklu imza cüzdanı; adresi ve imza eşiği satış açılmadan önce yayımlanır.
- **Yayımlanan adresler.** Satış sözleşmesi ve alıcı çoklu imza cüzdanı satış açılmadan önce; kademeli açılım ve LP kilidi sözleşmeleri ağın tam lansmanında yayımlanır. Yer tutucu yok.
- **Bot savunması.** İnsan doğrulaması, cihaz başına ve IP başına sınırlamalar, günlük puan kapakları ve bot geri alma.
- **Kanıtlanmış yapı taşları.** Kod gerektirmeyen sözleşmeler OpenZeppelin şablonlarından birleştirilir.

---

## 10. Riskler ve feragatname

- **Gelir vaadi yok.** PPL, puanlar ve ödüller bir yatırım ürünü değildir. Burada hiçbir şey kar, getiri veya getiri vaat etmez.
- **Fiyatlar sıfıra gidebilir.** jeton fiyatları yukarı, aşağı veya sıfıra gidebilir.
- **Mainnet Beta ana ağ değil.** Mainnet Beta jetonları ve bakiyeleri hiçbir değere sahip değildir. Puanlar, ödeme garantisi değil, aktivitenin bir kaydıdır.
- **Her şey ön niteliklidir.** Rakamlar, zaman çizelgeleri ve kurallar ana ağ'ten önce değişebilir ve topluluk yönetişimine tabidir.
- **Teknoloji riski.** Yazılımda hata olabilir. Bir denetim riski azaltır; bunu kaldırmaz.
- **Düzenleme.** Kurallar ülkeye göre değişir. PPL satış parametreleri `/buy` sayfasında (eğri **$0.005**/PPL'den); hub kontratı deploy edilene kadar alımlar kapalı. Satın almak için ücretsiz, tek seferlik bir insan doğrulaması gerekir (Telegram veya Human Passport); kimlik belgesi (KYC) istenmez.
- **Kendi araştırmanızı yapın.** Bu özet belge bilgidir, finansal, yasal veya vergi danışması değildir.

---

## Nasıl farklıyız

Yalnızca diğer ağlar hakkında doğrulanabilir halka açık gerçekler. Kaynaklar aşağıda.

| | Ethereum | Solana | People |
|---|---|---|---|
| Yakılan ücretler | Temel ücret yakılır ¹ | Temel ücretin %50'si yakılır ² | **%0 yakılır** |
| Ücreti alan | Doğrulayıcılar öncelik ücretini (bahşiş) alır ¹ | Doğrulayıcılar temel ücretin %50'sini ve öncelik ücretinin %100'ünü alırlar ² | **Doğrulayıcılar 30 · Topluluk 25 · Hazine 20 · Likidite 10 · Büyüme 15** |
| Erken finansman | Halka açık eter satışı, 2014 (42 gün, BTC cinsinden ödendi) ³ | Multicoin Capital tarafından yönetilen 20 milyon dolar Series A (2019); yatırımcılar SOL jetonlarını aldılar ⁴ | **Kendi finansmanı. VC yok, yatırımcı tahsisi yok** |
| Hesap oluşturma | Hesap oluşturmak hiçbir şeye mal olmaz; kimlik denetimi yok ⁵ | Protokol gereksi değil | **Ödüller yalnızca doğrulanmış insanlar için** |
| Yeni jeton topluluk payı | Protokol kuralı değil | Protokol kuralı değil | **%10 garanti** (toplamda **%27'ye kadar**) (%10 lansmanda + isteğe bağlı eğri artığı) |

1. ethereum.org — Gaz ve ücretler: https://ethereum.org/en/developers/docs/gas/
2. solana.com — Ücretler: https://solana.com/docs/core/fees
3. ethereum.org — Tarih (2014 Ether satışı): https://ethereum.org/en/history/
4. Solana Labs, «Solana Multicoin Capital önderliğinde 20 milyon dolar yatırım tamamladı» (30 Temmuz 2019): https://medium.com/solana-labs/solana-completes-20-million-raise-led-by-multicoin-capital-3d7f939475b6 · CoinDesk (30 Temmuz 2019): https://www.coindesk.com/markets/2019/07/30/multicoin-leads-20-million-round-for-speed-focused-solana
5. ethereum.org — Hesaplar: https://ethereum.org/en/developers/docs/accounts/

*Kaynaklar Ekim 2026'da kontrol edilmiştir. "Protokol kuralı/gereksi değil" alıntı yapılan dokümantasyonun böyle bir kuralı tanımlamadığı anlamına gelir. Bu, tasarım seçimlerini karşılaştırır, kaliteyi değil.*

---

## Bağlantılar

- Website: https://peopleblockchain.network
- Milyon Kurucu: https://peopleblockchain.network/founders
- özet belge: https://peopleblockchain.network/özet belge
- Telegram: https://t.me/people_blockchain
- X: https://x.com/Peoplebchain
- YouTube: https://www.youtube.com/@PeoplesBlockchain

---

### v1.0'da neler değişti

- Yeni bir jeton arzının **%27'sine kadar** topluluk havuzuna gidebilir: lansmanda **%10** garanti, artı yaratıcı lansmanda yakma yerine havuzu seçerse eğri artığından **~%17'ye kadar**. Ödemeler PEOPLE zaman kilidi ile doğrulanmış kişilere zamanla — anında değil, getiri vaadi değil.
- Ekip hak edişi **lansmanda %0, 6 aylık bekleme süresi, ardından 18 ay doğrusal** (toplam 24 ay).

- Başlatma ücretleri: onaylanan plan, **jeton lansmanı için 5 USD ve NFT basım için 10 USD** sabit ücret olup PPL, USDT veya USDC ile ödenebilir ve PPL ile TWAP fiyatından ödemede %20 indirim uygulanır; kurulu fabrikalar hâlâ sabit PPL ücreti almaktadır.
- **PPL topluluk satışı** `/buy` üzerindeki yayınlanmış üstel eğriyi kullanır (**$0.005**/PPL başlangıç; fiyatlar ve limitler açık; hub'a kadar alım kapalı). Satın almak için ücretsiz, tek seferlik bir insan doğrulaması gerekir (Telegram veya Human Passport); kimlik belgesi (KYC) istenmez.
- Güvenlik: Yapay zekâ modelleri tarafından incelendi: Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon (proje ekibi çalıştırdı). Bu bir güvenlik denetimi değildir. Henüz harici bir denetim yapılmadı.; bug ödül on every page.
- Çoklu imza cüzdanları. Ağ ücreti hazinesi: PEOPLE ağında 2/3 çoklu imza cüzdanı. Satış gelirleri: Base üzerindeki proje çoklu imza cüzdanı; adresi ve imza eşiği satış açılmadan önce yayımlanır.
- Bir jetonın eğrisi lansmandan sonraki **180 gün** içinde tükenmezse herkes onu sonlandırabilir ve satılmayan tokenlar o jetonın topluluk havuzuna gider. Tükenen eğri eskisi gibi likiditeye geçer. (Mainnet Beta'da canlı.)
- Satış, tükenene kadar (eğri $4M toplanınca kapanır) veya açılıştan itibaren 24 ay boyunca sürer; hangisi önce gerçekleşirse. Uzatma yoktur. Satılmayan PPL Community Pool'a gider. İade yoktur: her alım kesindir.
