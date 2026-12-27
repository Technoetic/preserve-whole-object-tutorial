// These named expressions are the two JavaScript functions shown in the lesson.
export const byFields = function check(flight, gate) {
  return flight === "RF207"
      && gate === "A3";
};

export const byObject = function check(pass) {
  return pass.flight === "RF207"
      && pass.gate === "A3";
};

export const fields = [
  { key: 'flight', label: '편명', options: ['RF207', 'RF318'] },
  { key: 'gate', label: '탑승구', options: ['A3', 'B7'] },
  { key: 'seat', label: '좌석', options: ['12A', '18F'] }
];

export function makePass(values = {}) {
  const pass = {};
  for (const { key, options } of fields) {
    pass[key] = options.includes(values?.[key]) ? values[key] : options[0];
  }
  return Object.freeze(pass);
}

export const testPasses = fields[0].options.flatMap(flight =>
  fields[1].options.flatMap(gate => fields[2].options.map(seat => makePass({ flight, gate, seat }))));

// Deliberate typo, only for the optional comparison exercise.
export function wrongProperty(pass) {
  return pass.flight === 'RF207' && pass.seat === 'A3';
}

export function compare(pass, candidate = byObject) {
  const before = byFields(pass.flight, pass.gate);
  const after = candidate(pass);
  return { pass, before, after, same: before === after };
}

export function program(mode) {
  const after = mode === 'after';
  const call = after ? 'check(pass);' : 'check(pass.flight, pass.gate);';
  const fn = after ? byObject : byFields;
  return ['// 함수 호출', call, '', '// 탑승구 검사', fn.toString()].join('\n');
}

export function runnable(mode, pass) {
  const source = program(mode).replace(/^(check\(.*\));$/m, 'console.log($1);');
  return declaration(pass) + '\n\n' + source;
}

export function declaration(pass) {
  const valid = makePass(pass);
  const members = fields.map(({ key }) => '  ' + key + ': ' + JSON.stringify(valid[key]));
  return 'const pass = {\n' + members.join(',\n') + '\n};';
}
