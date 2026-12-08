# ENLOG | Datalogger Takip

ENLOG tedarikçisine ait araç datalogger okumalarını (`Aralık 2026 – Kasım 2027`, aylık hedef `2 okuma`) gerçek zamanlı olarak takip etmek için geliştirilmiş modern, minimal ve karanlık mod destekli web uygulaması.

## Özellikler

- **Gerçek Zamanlı Firebase Senkronizasyonu**: Tüm ziyaretçiler tabloyu ve işlem loglarını Firebase Firestore üzerinden anlık olarak görüntüler.
- **Şifre Korumalı Güncelleme Yetkisi**: Yalnızca yetkili erişim şifresini (büyük-küçük harf duyarlı olmadan `enlog` veya `fasdat`) ve kullanıcı adını giren kişiler okuyucu durumlarını güncelleyebilir, not ekleyebilir veya yeni plaka tanımlayabilir.
- **Firebase Üzerinde Değiştirilemez İşlem Logları (`logs` koleksiyonu)**: Hangi kullanıcının hangi yetki grubuyla (`ENLOG` / `FASDAT`) hangi tarihte hangi işlemi yaptığını (önceki değer → yeni değer dahil) Firebase üzerindeki `logs` koleksiyonunda kalıcı olarak saklar.
- **Tam Veri Kapsamı**: Aralık 2026 – Kasım 2027 arasındaki tüm 12 aylık araç kayıtları (356 başlangıç kaydı).
- **Göz Yormayan Karanlık Mod**: Aydınlık ve karanlık tema desteği (`localStorage` ile kalıcı).
- **Filtreleme, Aylık Özet ve CSV Dışa Aktarım**: Plaka arama, ay/durum filtreleri, 12 aylık performans özeti ve Excel uyumlu UTF-8 CSV indirme.

## GitHub Pages Üzerinde Yayınlama

1. Bu depoyu GitHub'a gönderin (`main` dalına `git push`).
2. GitHub deponuzda **Settings > Pages > Build and deployment > Source** alanını **GitHub Actions** olarak seçin.
3. `.github/workflows/deploy.yml` iş akışı otomatik olarak `dist/` çıktısını yayınlayacaktır.
