# Locale Pair

İki JSON çeviri dosyasını karşılaştırır. Eksik veya fazladan anahtarları, metin ile nesne arasındaki tür farklarını ve değişen `{{name}}` yer tutucularını gösterir. Dosyaları değiştirmez.

## Kullanım

Node.js 18 veya daha yeni bir sürümle depo dizininde çalıştırın. Paket kurulumu gerekmez.

```sh
node check.mjs examples/en.json examples/tr.json
```

Eşleşen dosyalar için çıktı `OK` olur. Türkçe dosyada `{{name}}` yerine `{{user}}` yazarsanız araç şu farkı bildirir:

```text
Placeholders /account/welcome: expected ["name"], found ["user"]
```

Çıkış kodu 0 eşleşme, 1 çeviri farkı, 2 dosya, veri biçimi veya kullanım hatası anlamına gelir. Aynı komutu CI adımı olarak kullanabilirsiniz.

UTF-8 JSON dosyalarının kökünde bir nesne, altında iç içe nesneler veya metin değerleri olmalıdır. Yer tutucu adları harf veya alt çizgiyle başlar ve harf, rakam, alt çizgi veya nokta içerebilir (ASCII). Denetim ad kümelerini karşılaştırır, sıralamayı ve tekrar sayısını dikkate almaz. ICU ve printf biçimleri kapsam dışıdır.

## Test

```sh
node --test test.mjs
```

Hata bildirirken iki küçük örnek JSON dosyasını ve beklediğiniz sonucu paylaşabilirsiniz.
