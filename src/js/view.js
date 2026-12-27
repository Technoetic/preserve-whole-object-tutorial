const shapes = {
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H4m7-7-7 7 7 7"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1"/>',
  tick: '<path d="m4 12 5 5L20 6"/>',
  cross: '<path d="M5 5l14 14M19 5 5 19"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  plane: '<path fill="currentColor" stroke="none" d="M2 5 4 5 7 10 10 10 8 1 11 1 16 10 21 10 Q25 12 21 14 L16 14 11 23 8 23 10 14 7 14 4 19 2 19 3 12Z"/>',
  bulb: '<path d="M9 18v-1C9 14 5 14 5 9a7 7 0 0 1 14 0c0 5-4 5-4 8v1zM10 22h4M12 18v-6m-2-2 2 2 2-2"/>',
  split: '<path d="M4 12h3c5 0 3-6 8-6h5m-3-3 3 3-3 3M7 12c5 0 3 6 8 6h5m-3-3 3 3-3 3"/>',
  box: '<path d="m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
  book: '<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15"/>',
  code: '<path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  print: '<path d="M6 8V3h12v5M6 18H3V8h18v10h-3M6 14h12v8H6zM17 11h1"/>'
};

export const icon = name => `<svg class="icon ico-${name}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;

// Only the fixed lesson source is highlighted. Learner input is always assigned with .value.
export function highlight(line) {
  if (line.startsWith('//')) return '<span class="comment">' + line + '</span>';
  const escaped = line.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return escaped.replace(/"[^"]*"|\b(?:const|return|function|check|pass|flight|gate|seat)\b/g, token => {
    const type = token.startsWith('"') ? 'literal' : ['const', 'return', 'function'].includes(token) ? 'keyword'
      : token === 'check' ? 'method' : token === 'pass' ? 'object' : 'member';
    return '<span class="' + type + '">' + token + '</span>';
  });
}

export function editor(source) {
  return source.split('\n').map((line, index) =>
    `<span class="line" data-row="${index + 1}">${highlight(line)}</span>`).join('\n');
}

export function wireCopy(button, getSource) {
  let timer;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(getSource());
      button.innerHTML = icon('tick') + '복사 완료';
    } catch {
      button.textContent = '코드를 선택해 복사하세요';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { button.innerHTML = icon('copy') + '복사'; }, 2200);
  };
}
