# MimLine’ın kavramsal modeli

## Bir, tabiat ve ufuk

Bir, hareketin referans aldığı varlıktır. Kimlik aynı kalırken tabiat değişebilir. Tabiat, o anda hangi hareketlerin seçileceğini ve nasıl sonuçlanacağını belirleyen bilgiyi taşır. Adil atılımla Bir’e başvurmak geçmişte öğrenileni silmez. Ortak ufuk 0, yürütme sırasında ziyaret edilen bir düğüm değildir. Çekirdek ufka bir uzaklık veya limit atamaz.

## Kök cihetler ve boyut

Kök cihetler birer etikettir. Sonlu bir D kümesiyle başlanabilir veya ihtiyaç oldukça yeni etiketler üretilebilir. Bir etiketi başka bir etiketle eşlemek, bir rotayı ters çevirmek ve geometrik yansıma üç ayrı işlemdir. Çekirdek bunların hiçbirini kendiliğinden uygulamaz.

Örneğin düzlemde bir etikete θ açısı verip birim yönünü (cos θ, sin θ) seçelim. 46°, 75° ve 160° aynı iki koordinatı kullanır. 46°'nin ters yönü 226° bu kümede yoktur. İki boyutlu bir düzlemde istediğimiz kadar yön seçebiliriz.

Bir model her ciheti farklı bir karşıtla eşlemek ve iki kez karşıt alındığında başa dönmek istiyorsa sonlu cihet kümesinin eleman sayısı çift olmalıdır. Her eleman tam bir ikiliye girer. Üç cihetle bu özel şart sağlanamaz. Buna karşılık bir yansıma bir ciheti sabit bırakıp diğer ikisini değiştirebilir. Üçlü bir dönme de başka bir simetridir. Bir simetrinin etiketlerde tanımlanabilmesi, tabiatın onun ürettiği rotaları kabul edeceğini garanti etmez.

## Hareketin anlamı

k hareket sırasını, n ≥ 2 hedef etiketindeki sayıyı gösterir. Hareket m = (cihet, n, usul, çeşit) biçimindedir. Örneğin +2 → +3 → ^5 → +6 → +7 → -8 rotasında üçüncü hareketin numarası 5'tir. Hiçbir aynalı rota zorunlu değildir.

1. Tabiatın moves() üreticisi sıradaki hareketi seçer. Üreticinin kaldığı yer de yürütme durumuna dahildir.
2. Adil atılım Bir’den hesaplanır. Ardışık atılım bir önceki hedefi ve değeri kullanır. İlk hareket adildir.
3. Varsa evolve(sonuç) tabiatı günceller. Sonuç kullanıcıya verilir. Sonraki hareket istendiğinde üretici güncel tabiatı okuyabilir.

Mesafe için tek bir formül varsayılmaz. Deneyde kullanılan ağaç mesafesi uygulamanın seçimidir. Aynı hedefe gitmenin fiziksel maliyeti ile onu hangi referansla hesapladığımız ayrıdır.

## Kapsam

Bu sürüm bir hareket modeli sunar. Sayılar üzerinde kapalı bir aritmetik veya yeni bir boyut sayma kuralı tanımlamaz. Tabiatın davranışı Python fonksiyonlarına bırakıldığından sistemin ifade gücüne veya başka modellerden üstünlüğüne ilişkin genel bir sonuç çıkmaz.
