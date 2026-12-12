# Кладбища из перечня Московской области

Сверка открытых публикаций от 12 декабря 2026 года. В [списке для сайта](../tools/add-oblast.json) 1 649 уникальных сочетаний названия и адреса. Рубрики относятся к 51 муниципалитету, указанному в областном перечне. Поле city обычно обозначает муниципалитет, точный населённый пункт стоит искать в адресе. 1 647 адресов относятся к области и два к Москве.

## Как собирались сведения

- [Страница реестра ГУРБ Московской области](https://gurb.mosreg.ru/deyatelnost/pogrebenie-i-pokhoronnoe-delo/reestr-obektov-pokhoronnogo-naznacheniya?page=1) указана в source как адрес ведомства для проверки обновлений. Напрямую сверить с ведомственным файлом XLSX не удалось. Дата checked относится к чтению открытых копий. Статус собственности и полнота действующего ведомственного перечня не подтверждены.
- В [публикации по состоянию на 20 августа 2026 года](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/) доступны 1 517 записей с номерами в 49 муниципалитетах. Взяты наименования и адресные сведения, исключены две строки. Число в конце slug соответствует номеру в этой публикации. При обновлении нельзя полагаться на стабильность нумерации.
- В [открытой таблице по состоянию на 9 апреля 2026 года](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/) доступны 1 651 запись во всех 51 рубриках с учётом вторых страниц. Для Домодедова и Раменского использованы эти 134 полных адреса. Порядковое число в конце их slug отражает местоположение в алфавитном списке. Даты в поле info разделяют две публикации.
- Сопоставлены размеры всех 49 пересекающихся рубрик. Число записей по каждой совпало. В 1 376 случаях адрес нашёлся в той же рубрике без преобразования. В остальных 141 случае форматы, полнота или сами адреса расходятся, приоритет отдан августовской публикации. Например, для д. Знаменская в Егорьевске расходятся улицы. До прямой сверки с муниципалитетом такие записи пригодны для поиска по названию, конкретный въезд следует уточнять.
- Приведены в порядок пробелы, кавычки, явные опечатки в названии области. В названиях различены одноимённые участки Храбровского кладбища по адресам. Текущий режим захоронений, наличие свободных мест и конфессиональных участков не подтверждались. Время работы, контакты, координаты оставлены пустыми. Поисковый запрос в Яндекс Картах не гарантирует выбор нужного входа. Телефоны организаций, опубликовавших копии, не относятся к администрациям кладбищ.
- Поле referenceUrl ведёт в таблицу ниже на источники соответствующего округа. Посредники остаются в редакционных материалах. При добавлении адресов важно повторно проверить дубли с объектами Москвы и актуальность первичных данных.

## Решения по территории

- № 132, Фаустовское, Воскресенск. Оба списка без адреса, строка отложена до его подтверждения. Есть упоминание в [докладе администрации](https://vos-mo.ru/upload/iblock/3a2/69hndtu36g5yxlm1uu6ptepg9qd1m1g9/Doklad-2023-g-_1_.pdf#page=32).
- № 270, Сергиево-Демидовское, Дубна. Исключено из-за адреса в Тверской области.
- № 1056, д. Львово, Подольск, и № 1501, Машкинское, Химки. В адресах указана Москва. Для поиска сохранены названия подмосковных муниципалитетов в aliases.
- Митинское в Серпухове и Митинское московского оператора с разными адресами оставлены отдельно.

## Сверка по округам

| Муниципалитет | В перечне | В списке сайта | Фактический источник | Дополнительная публикация |
|---|---:|---:|---|---|
| <a id="district-1"></a>Балашиха | 15 | 15 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m03) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/balashikha/) |
| <a id="district-2"></a>Богородский | 27 | 27 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m04) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/bogorodskiy/) |
| <a id="district-3"></a>Бронницы | 2 | 2 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m05) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/bronnitsy/) |
| <a id="district-4"></a>Волоколамский | 52 | 52 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m06) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/volokolamskiy/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/volokolamskiy/?page=2) |
| <a id="district-5"></a>Воскресенск | 40 | 39 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m07) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/voskresensk/) |
| <a id="district-6"></a>Дмитровский | 76 | 76 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m08) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/dmitrovskiy/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/dmitrovskiy/?page=2) |
| <a id="district-7"></a>Долгопрудный | 4 | 4 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m09) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/dolgoprudnyy/) |
| <a id="district-8"></a>Домодедово | 51 | 51 | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/domodedovo/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/domodedovo/?page=2) | [Карточки](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/domodedovo/) |
| <a id="district-9"></a>Дубна | 3 | 2 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m10) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/dubna/) |
| <a id="district-10"></a>Егорьевск | 43 | 43 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m11) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/egorevsk/) |
| <a id="district-11"></a>Жуковский | 1 | 1 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m12) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/zhukovskiy/) |
| <a id="district-12"></a>Зарайск | 40 | 40 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m13) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/zaraysk/) |
| <a id="district-13"></a>Истра | 43 | 43 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m14) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/istra/) |
| <a id="district-14"></a>Кашира | 38 | 38 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m15) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/kashira/) |
| <a id="district-15"></a>Клин | 47 | 47 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m16) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/klin/) |
| <a id="district-16"></a>Коломна | 84 | 84 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m17) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/kolomna/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/kolomna/?page=2) |
| <a id="district-17"></a>Королёв | 1 | 1 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m18) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/korolev/) |
| <a id="district-18"></a>Котельники | 1 | 1 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m19) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/kotelniki/) |
| <a id="district-19"></a>Красногорск | 13 | 13 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m20) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/krasnogorsk/) |
| <a id="district-20"></a>Краснознаменск | 1 | 1 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m21) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/krasnoznamensk/) |
| <a id="district-21"></a>Ленинский | 18 | 18 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m22) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/leninskiy/) |
| <a id="district-22"></a>Лобня | 3 | 3 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m23) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/lobnya/) |
| <a id="district-23"></a>Лосино-Петровский | 5 | 5 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m24) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/losino-petrovskiy/) |
| <a id="district-24"></a>Лотошино | 26 | 26 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m25) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/lotoshino/) |
| <a id="district-25"></a>Луховицы | 31 | 31 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m26) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/lukhovitsy/) |
| <a id="district-26"></a>Лыткарино | 5 | 5 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m27) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/lytkarino/) |
| <a id="district-27"></a>Люберцы | 16 | 16 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m28) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/lyubertsy/) |
| <a id="district-28"></a>Можайский | 90 | 90 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m29) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/mozhayskiy/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/mozhayskiy/?page=2) |
| <a id="district-29"></a>Мытищи | 20 | 20 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m30) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/mytishchi/) |
| <a id="district-30"></a>Наро-Фоминский | 69 | 69 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m31) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/naro-fominskiy/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/naro-fominskiy/?page=2) |
| <a id="district-31"></a>Одинцовский | 48 | 48 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m32) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/odintsovskiy/) |
| <a id="district-32"></a>Орехово-Зуево | 92 | 92 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m33) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/orekhovo-zuevo/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/orekhovo-zuevo/?page=2) |
| <a id="district-33"></a>Павлово Посадский | 31 | 31 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m34) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/pavlovo-posadskiy/) |
| <a id="district-34"></a>Подольск | 21 | 21 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m35) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/podolsk/) |
| <a id="district-35"></a>Пушкинский | 26 | 26 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m36) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/pushkinskiy/) |
| <a id="district-36"></a>Раменский | 83 | 83 | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/ramenskiy/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/ramenskiy/?page=2) | [Карточки](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/ramenskij-okrug/) |
| <a id="district-37"></a>Рузский | 51 | 51 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m37) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/ruzskiy/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/ruzskiy/?page=2) |
| <a id="district-38"></a>Сергиево-Посадский | 64 | 64 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m38) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/sergievo-posadskiy/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/sergievo-posadskiy/?page=2) |
| <a id="district-39"></a>Серебряные Пруды | 37 | 37 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m39) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/serebryanye-prudy/) |
| <a id="district-40"></a>Серпухов | 44 | 44 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m40) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/serpukhov/) |
| <a id="district-41"></a>Солнечногорск | 33 | 33 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m41) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/solnechnogorsk/) |
| <a id="district-42"></a>Ступино | 74 | 74 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m42) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/stupino/) · [стр. 2](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/stupino/?page=2) |
| <a id="district-43"></a>Талдомский | 28 | 28 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m43) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/taldomskiy/) |
| <a id="district-44"></a>Фрязино | 2 | 2 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m44) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/fryazino/) |
| <a id="district-45"></a>Химки | 16 | 16 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m45) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/khimki/) |
| <a id="district-46"></a>Черноголовка | 2 | 2 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m46) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/chernogolovka/) |
| <a id="district-47"></a>Чехов | 39 | 39 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m47) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/chekhov/) |
| <a id="district-48"></a>Шатура | 30 | 30 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m48) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/shatura/) |
| <a id="district-49"></a>Шаховская | 37 | 37 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m49) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/shakhovskaya/) |
| <a id="district-50"></a>Щёлково | 22 | 22 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m50) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/shchelkovo/) |
| <a id="district-51"></a>Электросталь | 6 | 6 | [Август](https://ritual-pomosch.ru/kladbishcha/moskovskaya-oblast/#rp-h02-m51) | [Апрель](https://mixgranit.ru/kladbishcha/moskovskaya-oblast/elektrostal/) |

## Воспроизводимая проверка

```sh
node -e "const a=require('./tools/add-oblast.json'); console.log(a.length,new Set(a.map(x=>x.slug)).size,new Set(a.map(x=>x.name+'|'+x.address)).size,a.filter(x=>x.region==='mo').length,a.filter(x=>x.phone||x.lat||x.lng).length)"
```

Ожидается `1649 1649 1649 1647 0`.
