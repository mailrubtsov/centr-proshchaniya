// Один поиск для справочника и памяток. Запрос не покидает страницу.
(() => {
  const skip = new Set('и в во к с со по на у для о об при из от г им имени как где что если ли мне найти'.split(' '));
  const variants = [
    ['склиф','склифосовск'],
    ['москв', 'мск', 'moscow'],
    ['подмосков', 'мо', 'обл', 'област'],
    ['морг', 'патологоанатом', 'пао', 'патанатом'],
    ['больниц', 'гкб', 'клиник'],
    ['крематор', 'кремаци', 'кремиров'],
    ['кладбищ', 'погост'],
    ['храм', 'церк', 'собор'],
    ['похорон', 'погребен', 'захоронен'],
    ['смет', 'расход', 'стоимост', 'цен', 'цена', 'цену', 'цены', 'бюджет', 'прайс'],
    ['льгот', 'пособи', 'выплат', 'компенсаци'],
    ['перевоз', 'транспортиров', 'перевез', 'доставк'],
    ['поминк', 'поминальн'],
    ['урн', 'урна', 'урну', 'урне', 'урны', 'урной', 'урнами'],
    ['умер', 'скончал'],
    ['регистрац', 'зарегистрир'],
    ['медицинск', 'мед'],
    ['корп', 'корпус'], ['улиц', 'ул'], ['проезд', 'прд'], ['проспект', 'просп'],
    ['переулок', 'пер'], ['площадь', 'пл'], ['строение', 'стр'],
    ['бульвар', 'бул'], ['владение', 'вл', 'влад'], ['микрорайон', 'мкр'], ['шоссе', 'ш']
  ];

  function term(word) {
    const group = variants.find(list => list.some(v => v.length <= 3 ? word === v : word.startsWith(v)));
    if (group) return group[0];
    if (word.length < 5) return word;
    return word.replace(/(ская|ской|ского|ские|ский|ское|ском|скую|ским|ских|ями|ами|ого|ому|ах|ях|ые|ый|ий|ое|ой|ая|ия|ью|ье|ья|ам|ом|а|е|у|ы|и|я|ю)$/, ending =>
      word.length - ending.length >= 4 ? '' : ending);
  }

  function parse(text) {
    // Москва и Московская область — разные территории.
    const words = String(text ?? '').normalize('NFC').toLowerCase().replace(/ё/g, 'е')
      .replace(/\+7\s*\(\d{3}\)\s*\d{3}-\d{2}-\d{2}/g, ' ')
      .replace(/(?:гкб|больниц[аеуы]|клиник[аеуы])\s*(?:№|номер|#)?\s*(\d+)/g, 'больница гкб$1 $1')
      .replace(/московск[а-я]*\s+обл[а-я]*/g, 'подмосковье')
      .replace(/(\d+)[-–](?:й|я|го|ая|ый|ой|е)(?![а-я])/g, '$1')
      .replace(/пр-д/g, 'прд').replace(/б-р/g, 'бул').replace(/пр-т/g, 'просп')
      .replace(/(\d)\s*к(?=\d)/g, '$1 корп ')
      .replace(/(^|\s)(?:дом|д)\.?\s*(?=\d)/g, ' ')
      .replace(/(корп|к)(?=\d)/g, ' $1 ')
      .match(/гкб\d+|[а-яa-z]+|\d+[а-яa-z]?/g) || [];
    return words.filter(w => !skip.has(w) && w !== 'д').map(raw => ({raw, stem:term(raw)}));
  }

  // Допускаем одну вставку, удаление, замену либо перестановку соседних букв.
  function close(a,b) {
    if (a.length < 5 || b.length < 5 || Math.abs(a.length-b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length > b.length) return a.slice(i+1) === b.slice(i);
    if (a.length < b.length) return a.slice(i) === b.slice(i+1);
    return a.slice(i+1) === b.slice(i+1) ||
      (a[i] === b[i+1] && a[i+1] === b[i] && a.slice(i+2) === b.slice(i+2));
  }
  const cache = new Map();
  let latest, terms;
  globalThis.cdpMatch = (text, query = '') => {
    if (latest !== query) {
      latest = query;
      terms = parse(String(query).slice(0, 512));
    }
    if (!terms.length) return true;
    if (!cache.has(text)) {
      if (cache.size >= 12000) cache.clear();
      cache.set(text, parse(text));
    }
    const words = cache.get(text);
    return terms.every(q => words.some(w => {
      if (/^(гкб)?\d/.test(q.raw)) return q.raw === w.raw;
      if (q.raw === 'мо') return q.stem === w.stem;
      return q.stem === w.stem || w.raw.startsWith(q.raw) ||
        close(q.raw, w.raw) || close(q.stem, w.stem);
    }));
  };
})();
