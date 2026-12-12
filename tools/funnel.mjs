// Локальный отчёт. Только обезличенные записи формата docs/funnel.md.
import assert from 'node:assert/strict';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { relative, sep, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const sources = ['organic', 'ads', 'maps', 'direct', 'referral', 'offline', 'unknown'];
const shifts = ['day', 'night', 'unknown'];
const milestones = ['estimate', 'approved', 'order', 'contract'];
const kinds = ['service', 'callback', 'info', 'wrong', 'missed', 'test', 'spam', 'void', ...milestones];
const fields = ['id', 'case', 'rev', 'shift', 'source', 'kind'];
const ordinal = n => Number.isInteger(n) && n > 0 && n <= 9999999;
class InputError extends Error {}

function clean(rows) {
  if (!Array.isArray(rows)) throw new InputError('Нужен массив событий.');
  const versions = new Map(), latest = new Map();
  let duplicates = 0;
  for (const [i, row] of rows.entries()) {
    if (!row || typeof row !== 'object' || Object.keys(row).length !== fields.length ||
        !fields.every(k => Object.hasOwn(row, k)) || !ordinal(row.id) || !ordinal(row.case) ||
        !ordinal(row.rev) || !shifts.includes(row.shift) || !sources.includes(row.source) || !kinds.includes(row.kind)) {
      throw new InputError('Проверьте поля и обезличивание записи № ' + (i + 1));
    }
    const key = row.id + '/' + row.rev;
    const prev = versions.get(key);
    if (prev) {
      if (fields.some(k => prev[k] !== row[k])) throw new InputError('Конфликт версий в записи № ' + (i + 1));
      duplicates++;
      continue;
    }
    versions.set(key, row);
    if ((latest.get(row.id)?.rev ?? 0) < row.rev) latest.set(row.id, row);
  }
  return {
    duplicates, superseded: versions.size - latest.size,
    events: [...latest.values()].sort((a, b) => a.id - b.id)
  };
}

function empty() {
  return {answered: 0, missed: 0, info: 0, wrong: 0, service: 0, repeat: 0,
    estimate: 0, approved: 0, order: 0, contract: 0};
}
const pct = (n, d) => d ? Math.round(n / d * 10000) / 100 : null;
function metrics(row) {
  return {...row, answerPct: pct(row.answered, row.answered + row.missed),
    estimatePct: pct(row.estimate, row.service), approvalPct: pct(row.approved, row.estimate),
    contractPct: pct(row.contract, row.service)};
}

export function aggregate(rows) {
  const {events, duplicates, superseded} = clean(rows);
  const audit = {duplicates, superseded, test: 0, spam: 0, void: 0, repeatedStages: 0};
  const groups = new Map(), cases = new Map();
  function group({shift, source}) {
    const key = shift + '/' + source;
    if (!groups.has(key)) groups.set(key, {shift, source, ...empty()});
    return groups.get(key);
  }
  for (const event of events) {
    const {kind} = event;
    if (['test', 'spam', 'void'].includes(kind)) {
      audit[kind]++;
      continue;
    }
    const lead = cases.get(event.case);
    if (milestones.includes(kind)) {
      if (!lead || (kind === 'approved' && !lead.stages.has('estimate'))) {
        throw new InputError('Нарушена последовательность событий. Проверьте начало дела и выдачу сметы.');
      }
      if (lead.stages.has(kind)) audit.repeatedStages++;
      else {
        lead.stages.add(kind);
        lead.group[kind]++;
      }
      continue;
    }
    if (kind !== 'callback') {
      const current = group(event);
      if (kind === 'missed') current.missed++;
      else current.answered++;
      if (kind !== 'service') {
        if (kind !== 'missed') current[kind]++;
        continue;
      }
    }
    if (lead) lead.group.repeat++;
    else {
      const first = group(event);
      first.service++;
      cases.set(event.case, {group: first, stages: new Set()});
    }
  }
  const total = empty();
  for (const row of groups.values()) for (const field of Object.keys(total)) total[field] += row[field];
  return {total: metrics(total), groups: [...groups.values()].map(metrics), audit};
}

function selfTest() {
  const ev = (kind, patch = {}) => ({id: 1, case: 1, rev: 1, source: 'organic', shift: 'day', kind, ...patch});
  const run = (...items) => aggregate(items.map((item, index) =>
    typeof item === 'string' ? ev(item, {id: index + 1}) : item));
  const tests = [
    () => assert.equal(run().total.contractPct, null),
    () => assert.equal(run('missed').total.answerPct, 0),
    () => assert.equal(run('info').total.service, 0),
    () => assert.equal(run('wrong').total.answered, 1),
    () => assert.equal(run('test', 'spam').groups.length, 0),
    () => assert.equal(run('service','service').total.service, 1),
    () => assert.equal(run('missed','callback').total.answered, 0),
    () => assert.equal(run('info','service','estimate').total.estimatePct, 100),
    () => assert.equal(run('service','estimate','approved').total.approvalPct, 100),
    () => assert.equal(run('service','order').total.contract, 0),
    () => assert.equal(run('service','contract','contract').total.contract, 1),
    () => assert.equal(run('service','estimate','estimate').audit.repeatedStages, 1),
    () => assert.equal(run(ev('missed'),ev('missed')).audit.duplicates, 1),
    () => assert.equal(run(ev('void',{rev:2}),ev('missed')).total.missed, 0),
    () => assert.equal(run('service',ev('service',{id:2,case:2}),ev('service',{id:2,rev:2})).total.repeat, 1),
    () => assert.equal(run('service',ev('contract',{id:2,shift:'night',source:'unknown'})).groups[0].contract, 1),
    () => assert.equal(run('service','contract',ev('service',{id:3,case:2,source:'maps'})).total.contractPct, 50),
    () => assert.throws(() => run(ev('info'),ev('service')), InputError),
    () => assert.throws(() => run('contract'), InputError),
    () => assert.throws(() => run(ev('service',{comment:'test'})), InputError)
  ];
  tests.forEach(test => test());
  console.log('Локальный отчёт. Вымышленные сценарии пройдены — ' + tests.length + ' из ' + tests.length);
}

function report(path) {
  const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
  const file = realpathSync(path);
  const part = relative(root, file);
  if (!(part.startsWith('..' + sep) || isAbsolute(part)) || !file.endsWith('.json') || !statSync(file).isFile()) {
    throw new InputError('Требуется локальный файл .json за пределами проекта.');
  }
  const data = aggregate(JSON.parse(readFileSync(file, 'utf8')));
  console.log(JSON.stringify(data, null, 2));
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--self-test') selfTest();
  else if (args.length === 1 && !args[0].startsWith('-')) {
    try { report(args[0]); }
    catch (err) {
      console.error(err instanceof InputError ? err.message : 'Не удалось прочитать файл. Проверьте путь и формат JSON.');
      process.exitCode = 1;
    }
  } else {
    console.log('node tools/funnel.mjs --self-test\nnode tools/funnel.mjs /path/to/anonymous.json');
    if (args.length) process.exitCode = 1;
  }
}
