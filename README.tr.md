# MimLine

[English](README.md)

**Bir elmayı merkez alırsak hangi yönde ilerlemek bizi hücrelerine, hangi yönde ilerlemek bahçesine götürür?** MimLine, bir varlığın iç yapısını, çevresini ve değişen hareket kurallarını Python ile modellemeyi araştırıyor.

![Bir merkezden aynı düzlemde uzanan üç cihet](docs/directions.svg)

[Hızlı başlangıç](#start) · [Atılım çeşitleri](#moves) · [Deney](#experiment) · [Sık sorulanlar](#faq)

[Kavramsal model](research/model.tr.md) · [Makale](research/paper.md) · [Deney kodu](research/experiment.py) · [Sonuçlar](research/results.csv)

**MimLine, varlığın kendisinden başlar.** Bir elmayı inceliyorsak `1` o elmadır. Elmanın var olmadan önceki hâlinden yola çıkmayız. `-1`, Bir’in negatifidir ve çizgide yer almaz. Bir’den hangi cihete yönelirsek yönelelim ilk atılımı `2` ile adlandırırız.

```text
        -3 ← -2 ← 1 → +2 → +3
```

## Elmanın içinde ve dışında

Elmanın kabuğuna dokunduğumuzu düşünelim. Eksi cihetinde kabuğun altındaki dokuya, artı cihetinde elmayı taşıyan dala ilerleyebiliriz. Üçüncü bir cihette aynı elmanın zaman içindeki değişimini izleyebiliriz.

```mermaid
flowchart LR
    A(("1 · Elma")) --> B["−2 · Meyve eti"] --> C["−3 · Hücre"]
    A --> D["+2 · Dal"] --> E["+3 · Ağaç"] --> F["+4 · Bahçe"]
    A --> G["^2 · Bugün"] --> H["^3 · Bir hafta sonra"]
```

Bu örnekte üç ayrı soru soruyoruz. Elma nelerden oluşur? Neye bağlıdır? Zamanla nasıl değişir? İşaretlere bu anlamları örneği kuran kişi veriyor. Bir robot için aynı işaretler açılara karşılık gelebilir.

<a id="start"></a>

## Hızlı başlangıç

Python 3.8 veya üzeri yeterli. Örnekler yalnızca standart kütüphaneyi kullanır.

```sh
git clone https://github.com/El-Baca-Org/MimLine.git
cd MimLine
```

Depo kökünde Python’u açıp ilk üç hedefi sorgulayın.

```python
from mimline import MimLine

layers = {
    "-": {2: "Meyve eti", 3: "Hücre"},
    "+": {2: "Dal", 3: "Ağaç", 4: "Bahçe"},
    "^": {2: "Bugün", 3: "Bir hafta sonra"},
}
apple = MimLine("Elma", roots=layers, nature=layers, rules={
    (d, "default"): lambda data, n, key=d: data[key][n] for d in layers
})

print(apple.step("-", 3))  # Hücre
print(apple.step("+", 4))  # Bahçe
print(apple.step("^", 3))  # Bir hafta sonra
```

## Mesafe Bir’in tabiatına bağlıdır

Şemadaki eşit boşluklar yalnızca yazıyı okunur kılar. `+2` içindeki `+` ciheti, `2` ilk atılımı gösterir. Bu atılımın uzunluğunu yokluktan varlığa geçişle ölçmeyiz. İki farklı varlığın `+2`si farklı mesafeler verebilir. Aynı varlık için aynı cihette birden çok kaydırma fonksiyonu da seçebiliriz. Örneğin dört birim zıplayan bir `+2`ye `*2` diyebiliriz. Buradaki yıldız çarpma işlemi değildir.

`+3` için de ayrı bir kural seçilebilir. İlk atılımın uzunluğu sonraki atılımın uzunluğunu belirlemez. Dolayısıyla bütün varlıklar için geçerli tek bir sayı doğrusu varsaymıyoruz.

İki cihetli örnekte `-` ile elmanın özüne, `+` ile onu kuşatan kapsama yönelebiliriz. Üçüncü bir cihete `^` dersek onun ilk atılımı `^2` olur. Cihet sayısını artırmakla aynı cihetteki kaydırmayı değiştirmek farklı seçimlerdir.

Aynı etiketin üç farklı yorumunu karşılaştıralım. Her çizgi bir birim uzunluğu gösteriyor.

```text
A       1 ────── +2       6
B       1 ───────── +2    9
A (*)   1 ──── *2         4
```

## Kök cihetler ve boyut

Bir düzlemde 46°, 75° ve 160° doğrultularının her biri ayrı bir cihet olabilir. Üçü de aynı iki koordinatı kullanır. Etiketler karşıtlık veya yansıma tanımlamaz. Aşağıdaki rota kendi başına geçerlidir. Bir aynası olması gerekmez.

```python
from mimline import MimLine, Move

class Planar:
    angles = {"+": 46, "-": 75, "^": 160}

    def moves(self):
        for direction, order in zip("++^++-", (2, 3, 5, 6, 7, 8)):
            yield Move(direction, order, "direct")

    def direct(self, move):
        return self.angles[move.direction]

line = MimLine("A", roots=("+", "-", "^"), nature=Planar())
assert [r.value for r in line.mixed_steps()] == [46, 46, 160, 46, 46, 75]
```

`roots` verildiğinde bu küme dışındaki cihetler reddedilir. Verilmediğinde cihetler hareket sırasında üretilebilir. Eski `centerArray` yalnızca eksi ve artı cihetlerini gösterir. Tüm rota için `mixed_steps()` kullanın.

**Peki 46° yönünde dört birim ilerlersek nereye varırız?** Bir’i düzlemde (0, 0) koordinatına yerleştirelim. Buradaki sıfırlar koordinat değerleridir. MimLine’ın ufkunu temsil etmezler.

```python
from math import cos, radians, sin
from mimline import MimLine

def shift(angles, n):
    angle = radians(angles[n])
    return round(4 * cos(angle), 2), round(4 * sin(angle), 2)

plane = MimLine("P", roots=("+",), nature={2: 46}, rules={("+", "*"): shift})
assert plane.step("+", 2, "*") == (2.78, 2.88)
```

### Üç cihet varsa karşıtları nerede?

Yukarıdaki çizimde açıları pozitif x ekseninden saat yönünün tersine ölçüyoruz. 46° yönünün tam karşısı 226° olur. Bu açı kümede yok. Üstelik 75° yönüne `-` yazmamız onu 46° yönünün karşıtı yapmaz.

| Seçim | Etiketlere etkisi |
|---|---|
| Asimetrik rota | `+2 → +3 → ^5 → +6 → +7 → -8` tek başına geçerli |
| İki etiketi değiştirme | `+` ile `-` yer değiştirir, `^` sabit kalır |
| Üçlü dönüşüm | `+ → - → ^ → +` üç uygulamada başa döner |

Son iki satır olası etiket kurallarıdır. Bunların düzlemdeki açılara da uyup uymadığı ayrıca sınanır. Üç etiketi hiçbiri açıkta kalmadan farklı karşıtlarla ikili eşlemek mümkün değildir. [Nedenini okuyun](research/model.tr.md).

## Sıfır ufuktur

Çizgide saymaya `1` ile başlarız. `0` adımlar arasında yer almaz. Bir, yatayda da dikeyde de sıfırın üstündedir. Her cihette fonksiyonlarla uzandığımız ufku aynı `0` ile gösteririz. Bu “sınır olmayan sınır”, sonlu çizimin bittiği yerde ulaştığımız bir konum değildir. İki uçta aynı işaretin görünmesi bir uçtan diğerine geçiş ya da döngü tanımlamaz.

```text
0 ··· −4 ← −3 ← −2 ← 1 → +2 → +3 → +4 ··· 0
```

## Python örneği

Python 3.8+ ile depo kökünde çalıştırın. Aşağıdaki mesafeler ve `^` için seçilen iki bileşenli kaydırma yalnızca örnektir.

```python
from mimline import MimLine

rules = {
    ("+", "default"): lambda nature, k: nature[k],
    ("+", "*"): lambda nature, k: 4,
    ("-", "default"): lambda nature, k: nature[k] / 2,
    ("^", "default"): lambda nature, k: (0, nature[k]),
}
a = MimLine("A", nature={2: 6, 3: 1}, rules=rules)
b = MimLine("B", nature={2: 9}, rules=rules)

assert a.step("+", 2) == 6
assert b.step("+", 2) == 9
assert a.step("+", 2, "*") == 4
assert a.step("-", 2) == 3
assert a.step("^", 2) == (0, 6)
assert a.step("+", 3) == 1
assert a.centerArray == [-2, 1, 2]
assert a.horizon_view() == [0, -2, 1, 2, 0]
```

`step` seçilen fonksiyona varlığın tabiatını ve atılım sırasını verir. Sonuçları toplamaz. Tanımsız kurallar için `KeyError` verir. Sonsuz boyutlu kaydırmaların matematiği henüz açık bir araştırma konusudur.

<a id="moves"></a>

## Adil ve ardışık atılım

| Usul | +4 için hangi bilgi kullanılır? |
|---|---|
| Adil | Bir’in güncel tabiatındaki 4 numaralı değer |
| Ardışık | +3 sonucu ve 4 numaralı değer |
| Karma | Tabiatın bu adım için seçtiği usul |

```text
Adil       1 ───────────────────────→ +4 (2)
Ardışık    1 → +2 (6) → +3 (7) → +4 (9)
```

**Adil atılım** için önerilen “adil” sözü, her hedefin aynı başlangıcı paylaşmasını ifade eder. Mesafeler farklı olabilir. `step("+", 4)` doğrudan Bir’den `+4`ü hesaplar. `+2` ve `+3`ün sonuçlarına ihtiyaç duymaz.

**Ardışık atılım** da Bir’den başlar. `sequential_step` önce seçilen cihet ve çeşitle ilk atılımı hesaplar. Ardından her aşamada `advance` fonksiyonuna Bir’in tabiatını, sırayı ve önceki sonucu verir. Aşağıdaki örnekte toplama kullanıyoruz. Başka dönüşümler de seçilebilir.

```python
from mimline import MimLine

line = MimLine("A", nature={2: 6, 3: 1, 4: 2},
               rules={("+", "default"): lambda nature, k: nature[k]})

def advance(nature, k, previous):
    return previous + nature[k]

assert line.step("+", 4) == 2
assert line.sequential_step("+", 4, advance) == 9  # 6 → 7 → 9
```

## Karma atılım

Bir’in tabiatı her harekette ciheti, hedef numarasını ve atılım biçimini seçer. Örneğin aşağıdaki yedinci hareketin hedefi `^3`. Cihet değişirken önceki sonuç korunabilir. Aynı cihette kalırken de yeniden Bir’den hareket edilebilir.

```text
Hedef     +2       +3       +4       +5       -6       -7       ^3
Biçim     adil     ardışık  adil     ardışık  ardışık  ardışık  ardışık
Sonuç     20       23       40       45       39       32       35
```

Bu örnekte adil atılım hedef numarasının on katını verir. Ardışık atılımda seçilen kural `-` için numarayı çıkarır, diğer cihetlerde ekler. Dolayısıyla `+4` doğrudan 40 verir ve `^3` önceki 32 üzerinden 35’e ulaşır.

**Hesap hangi sonuca dayanıyor?** Oklar hesaplama bağımlılığını gösteriyor. Program önce `+3`ü ziyaret ediyor ama `+4`ü hesaplarken yeniden Bir’e başvuruyor.

```mermaid
flowchart LR
    A(("1")) --> B["+2 · 20"] --> C["+3 · 23"]
    A --> D["+4 · 40"] --> E["+5 · 45"] --> F["−6 · 39"] --> G["−7 · 32"] --> H["^3 · 35"]
```

```python
from itertools import count, islice
from mimline import MimLine, Move

class Nature:
    def __init__(self, direct_at):
        self.direct_at = direct_at

    def moves(self):
        for k in range(2, 8):
            direction = "+" if k < 6 else "-"
            mode = "direct" if k in self.direct_at else "sequential"
            yield Move(direction, k, mode)
        yield Move("^", 3, "sequential")
        for i in count(1):
            yield Move(f"d{i}", 2, "direct")

    def direct(self, move):
        return 10 * move.order

    def advance(self, move, previous):
        delta = -move.order if move.direction == "-" else move.order
        return previous.value + delta

line = MimLine("A", nature=Nature({2, 4}))
route = line.mixed_steps()
first = list(islice(route, 7))
assert [r.value for r in first] == [20, 23, 40, 45, 39, 32, 35]
assert next(route).move.direction == "d1"
```

Her `mixed_steps()` çağrısı yeni bir rota başlatır. İlk hareket adildir. Adil atılımda kayıtlı bir cihet ve çeşit kuralı varsa o kullanılır, yoksa `nature.direct(move)` çağrılır. Ardışık atılımda `nature.advance` önceki hedefi ve sonucunu birlikte alır.

Rota istek üzerine ilerler. Örnekte `^3`ten sonra her adımda yeni bir cihet üretilir. Sınırsız rotalardan sonlu kesitler almak için `islice` kullanın.

## Atılım Bir’in tabiatını değiştirdiğinde

`mixed_steps()` her sonucu kullanıcıya vermeden önce varsa `nature.evolve(outcome)` çağrısını yapar. Bu fonksiyon tabiatı yerinde günceller. `moves()` bir sonraki hedefi seçerken güncel tabiatı okur. Örnekte ilk ölçüm 5 veya üzerindeyse Bir’den `^3`e adil atılım yapılır. Daha küçükse `+2`den `+3`e ardışık devam edilir.

Adil atılım önceki sayısal sonucu girdi olarak almaz. Ancak o sonucun tabiatta bıraktığı etkiyi taşıyabilir. Yeni bir rota da mevcut tabiatla başlar. Bağımsız deneyler için yeni bir tabiat nesnesi oluşturun.

```mermaid
flowchart TD
    A["+2"] --> B{"İlk ölçüm ≥ 5?"}
    B -->|6| C["Adil · ^3"]
    B -->|4| D["Ardışık · +3"]
    C --> E["10"]
    D --> F["4 + 1 = 5"]
```

```python
from mimline import MimLine, Move

class Search:
    def __init__(self, reading):
        self.reading = reading
        self.redirect = False

    def moves(self):
        yield Move("+", 2, "direct")
        if self.redirect:
            yield Move("^", 3, "direct")
        else:
            yield Move("+", 3, "sequential")

    def direct(self, move):
        return self.reading if move.order == 2 else 10

    def advance(self, move, previous):
        return previous.value + 1

    def evolve(self, outcome):
        self.redirect = outcome.value >= 5

assert [r.value for r in MimLine("A", nature=Search(6)).mixed_steps()] == [6, 10]
assert [r.value for r in MimLine("B", nature=Search(4)).mixed_steps()] == [4, 5]
```

<a id="experiment"></a>

## Deney · Bir ipucuna ne zaman güvenmeli?

Bir robotun üç koridordan birinde duran hedefi aradığını düşünün. Hedefin her koridorda bulunma olasılığı 1/3. Koridor seçildikten sonra her konum eşit olasılıklı. Robot önce `+` kolunu tarıyor. Bulamazsa kalan iki koldan birini işaret eden bir ipucu alıyor.

```text
             +  ●────── 6
               /
         1 ──── −  ●────────── 10
               \
             ^  ●────────────── 14
```

### Hedef ^ kolunun ilk konumundaysa

| İzlenen yol | Yol hesabı | Maliyet |
|---|---|---:|
| Önce kısa kol | 6 git + 6 dön + 10 git + 10 dön + 1 ilerle | 33 |
| İpucu doğru, önce uzun kol | 6 git + 6 dön + 1 ilerle | 13 |

Bu tek hedefte doğru karar 20 birim kazandırıyor. Hedef kısa kolda olsaydı uzun kolu önce taramak 28 birim kaybettirirdi. Bu asimetri yüzünden yarı yarıya doğru bir ipucunu izlemek pahalıya gelebilir.

```python
from fractions import Fraction
from research.experiment import trial

p = Fraction(3, 4)
assert trial("short", p, ("^", 1), True) == (33, 17)
assert trial("follow", p, ("^", 1), True) == (13, 7)
```

İlk sayı yol maliyeti, ikinci sayı incelenen konum sayısıdır. Geri dönüşte aynı konumları yeniden incelemiyoruz.

### Bütün hedeflerin ağırlıklı ortalaması

| İpucunun doğruluğu | Kısa kolu seç | İpucunu izle | Güvenilirliği hesaba kat |
|---|---:|---:|---:|
| %25 | 20,17 | 25,50 | **17,50** |
| %50 | **20,17** | 21,50 | **20,17** |
| %75 | 20,17 | **17,50** | **17,50** |
| %100 | 20,17 | **13,50** | **13,50** |

Üç kollu arama deneyinde %75 güvenilir bir ipucunu izlemek, kısa kalan kolu önce taramaya göre beklenen yolu %13,22 azalttı. %50 güvenilirlikte aynı karar maliyeti %6,61 artırdı. Kazanç hangi kolun seçildiğine bağlıydı. Aynı rotanın adil ve karma gösterimleri aynı yol maliyetini verdi.

**%25 doğru bir ipucu nasıl faydalı olabilir?** İki seçenek kaldığında ipucunun tersini seçmek %75 olasılıkla doğru kola götürür. Bu deneyde 5/12 ile 7/12 arasında kısa kolu seçmek en az diğer seçenekler kadar iyidir. Eşikler kol uzunluklarına ve olasılıklara bağlıdır.

[Makale taslağı](research/paper.md) · [42 sonuç satırı](research/results.csv) · [Formül testleri](math-T/test_search.py)

Aşağıdaki komutlar 30 hedef, 2 ipucu sonucu, 7 güvenilirlik değeri ve 6 strateji için 2.520 durumu yeniden hesaplar ve testleri çalıştırır.

```sh
python3 -B -m research.experiment
python3 -B -m unittest discover -s math-T
```

<a id="faq"></a>

## Sık sorulanlar

**İlk atılım neden 2?** Bir, varlığın kendisini gösterir. İlk komşuya 2 etiketi verilir. Sayının büyüklüğü tek başına gidilen mesafeyi vermez.

**Adil atılım geçmişi siliyor mu?** Hayır. Önceki sonuç tabiatı değiştirdiyse bu etki Bir’den yapılan yeni hesaba taşınabilir.

**Sınırsız bir rotayı nasıl durdururum?** `islice(line.mixed_steps(), 10)` ile ilk on sonucu okuyun. Açık uçlu bir üreticinin tamamını listeye çevirmeyin.

**Deney neyi gösteriyor?** Sabit bir düzende karar politikasının etkisini ölçüyor. Başka arama algoritmalarına karşı genel bir üstünlük veya yeni bir sayı teorisi kanıtı sunmuyor.

**Önceki sürümden geçiş.** `centerArray` ve `dimensional_centerArray` artık uçlarda sıfır taşımaz. Eski çizim için `horizon_view()` kullanın. Diziler yalnızca iki ciheti gösterir. Alt listelerdeki sıfırlar Python indisleridir. Yazdırmak için `display()` çağırın.

## Lisans

Bu proje T1 Lisansı altında lisanslanmıştır. Lisansı edinmek veya daha fazla bilgi için lütfen doğrudan benimle iletişime geçin. Eğer ulaşılamazsam, herhangi bir lisans verilmediği kabul edilmelidir.
