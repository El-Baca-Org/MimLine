# MimLine

[English](README.md)

[Kavramsal model](research/model.tr.md) · [Makale](research/paper.md) · [Deney kodu](research/experiment.py) · [Sonuçlar](research/results.csv)

Üç kollu arama deneyinde %75 güvenilir bir ipucunu izlemek, kısa kalan kolu önce taramaya göre beklenen yolu %13,22 azalttı. %50 güvenilirlikte aynı karar maliyeti %6,61 artırdı. Kazanç hangi kolun seçildiğine bağlıydı. Aynı rotanın adil ve karma gösterimleri aynı yol maliyetini verdi.

**MimLine, varlığın kendisinden başlar.** Bir elmayı inceliyorsak `1` o elmadır. Elmanın var olmadan önceki hâlinden yola çıkmayız. `-1`, Bir’in negatifidir ve çizgide yer almaz. Bir’den hangi cihete yönelirsek yönelelim ilk atılımı `2` ile adlandırırız.

```text
        -3 ← -2 ← 1 → +2 → +3
```

## Mesafe Bir’in tabiatına bağlıdır

Şemadaki eşit boşluklar yalnızca yazıyı okunur kılar. `+2` içindeki `+` ciheti, `2` ilk atılımı gösterir. Bu atılımın uzunluğunu yokluktan varlığa geçişle ölçmeyiz. İki farklı varlığın `+2`si farklı mesafeler verebilir. Aynı varlık için aynı cihette birden çok kaydırma fonksiyonu da seçebiliriz. Örneğin dört birim zıplayan bir `+2`ye `*2` diyebiliriz. Buradaki yıldız çarpma işlemi değildir.

`+3` için de ayrı bir kural seçilebilir. İlk atılımın uzunluğu sonraki atılımın uzunluğunu belirlemez. Dolayısıyla bütün varlıklar için geçerli tek bir sayı doğrusu varsaymıyoruz.

İki cihetli örnekte `-` ile elmanın özüne, `+` ile onu kuşatan kapsama yönelebiliriz. Üçüncü bir cihete `^` dersek onun ilk atılımı `^2` olur. Cihet sayısını artırmakla aynı cihetteki kaydırmayı değiştirmek farklı seçimlerdir.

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

## Sıfır ufuktur

Çizgide saymaya `1` ile başlarız. `0` adımlar arasında yer almaz. Bir, yatayda da dikeyde de sıfırın üstündedir. Her cihette fonksiyonlarla uzandığımız ufku aynı `0` ile gösteririz. Bu “sınır olmayan sınır”, sonlu çizimin bittiği yerde ulaştığımız bir konum değildir. İki uçta aynı işaretin görünmesi bir uçtan diğerine geçiş ya da döngü tanımlamaz.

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

## Adil ve ardışık atılım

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

**Önceki sürümden geçiş.** `centerArray` ve `dimensional_centerArray` artık uçlarda sıfır taşımaz. Eski çizim için `horizon_view()` kullanın. Diziler yalnızca iki ciheti gösterir. Alt listelerdeki sıfırlar Python indisleridir. Yazdırmak için `display()` çağırın.

Deneyi yeniden üretmek ve testleri çalıştırmak için depo kökünde şu komutları kullanın.

```sh
python3 -B -m research.experiment
python3 -B -m unittest discover -s math-T
```

## Lisans

Bu proje T1 Lisansı altında lisanslanmıştır. Lisansı edinmek veya daha fazla bilgi için lütfen doğrudan benimle iletişime geçin. Eğer ulaşılamazsam, herhangi bir lisans verilmediği kabul edilmelidir.
