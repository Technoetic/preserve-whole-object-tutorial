import { makePass, compare, program, runnable, declaration, fields, testPasses, wrongProperty } from '../flight.js';
import { read, write } from '../session.js';
import { icon, editor, highlight, wireCopy } from '../view.js';

const sky = new URL('../../art/jeju.webp', import.meta.url);
const examples = testPasses.map(item => compare(item));

function ticket() {
  return `<section class="ticket" aria-label="탑승권 객체 pass">
    <div class="ticket-face">
      <img class="sky" alt="제주 앞바다와 한라산 위로 날아가는 여객기" src="${sky}" width="2172" height="724" fetchpriority="high">
      <pre id="pass-code" hidden><code></code></pre>
    </div>
    <div class="cities">
      <div><b>GMP</b><span>서울 김포</span></div>
      <div class="track" aria-hidden="true"><i></i>${icon('plane')}<i></i></div>
      <div><b>CJU</b><span>제주</span></div>
    </div>
    <div class="fields">${fields.map(({ key, label, options }) =>
      `<label><span>${label} <code>${key}</code></span>
       <span class="select"><select name="${key}" aria-label="${label} ${key}">${options.map(x =>
         `<option value="${x}">${x}</option>`).join('')}</select>${icon('down')}</span></label>`
    ).join('')}</div>
    <div class="stub"><button id="flip" aria-expanded="false" aria-controls="pass-code">
      ${icon('code')} <code>pass</code> <span>객체 보기</span>
    </button><i class="barcode" aria-hidden="true"></i></div>
  </section>`;
}

function wires(mode) {
  const labels = mode === 'before' ? ['pass.flight', 'pass.gate'] : ['pass'];
  return `<span class="transit-count">인수 ${labels.length}개</span>
    <div class="paths">${labels.map(label =>
      `<div class="wire"><i aria-hidden="true"></i><code>${label}</code></div>`).join('')}</div>`;
}

function testRows(rows) {
  return rows.map(({ pass, before, after, same }) =>
    `<tr data-same="${same}"><th scope="row">${pass.flight}</th><td>${pass.gate}</td><td>${pass.seat}</td>
      <td>${before}</td><td>${after}</td><td>${same ? '일치' : '불일치'}</td></tr>`).join('');
}

function tests() {
  return `<details class="tests">
    <summary>${icon('check')}<span>변경 전후 결과 비교</span>
      <b></b>${icon('down')}</summary>
    <div class="checks">
      <p>편명, 탑승구, 좌석을 두 가지씩 조합했습니다. 두 함수가 모두 <code>false</code>를 반환해도 결과는 일치합니다.</p>
      <label class="mistake"><input type="checkbox" id="typo">비교표에서만 <code>gate</code>를 <code>seat</code>로 바꿔 보기</label>
      <p class="diagnosis" role="status"></p>
      <table><caption class="sr">탑승권 조합별 두 함수의 실행 결과</caption>
        <thead><tr>${['편명', '탑승구', '좌석', '변경 전', '변경 후', '비교'].map(x => '<th scope="col">' + x + '</th>').join('')}</tr></thead>
        <tbody></tbody>
      </table>
      <p>왼쪽에 세로선이 있는 행이 현재 탑승권입니다. 좌석만 다른 두 행을 비교해 보세요.</p>
    </div>
  </details>`;
}

export class Lab {
  title = '객체 통째로 넘기기';

  render(root, { mode }) {
    this.root = root;
    this.mode = mode;
    this.pass = makePass(read('pass'));
    root.innerHTML = `<div class="intro">
      <div>
        <p class="eyebrow" lang="en">Preserve Whole Object</p>
        <h1>객체 통째로 넘기기</h1>
        <p class="lead">탑승권에서 편명과 탑승구를 누가 꺼낼까요? 두 코드를 비교해 보세요.</p>
      </div>
      <div class="switch" role="group" aria-label="비교할 코드">
        <button data-mode="before">${icon('split')} 변경 전</button>
        <button data-mode="after">${icon('box')} 변경 후</button>
      </div>
    </div>
    <div class="lab">
      ${ticket()}
      <div class="transit" role="group" aria-label="함수에 전달하는 인수"></div>
      <section class="console" aria-label="탑승구 검사 코드">
        <div class="file"><span><b aria-hidden="true">JS</b>gate.js</span>
          <button class="copy" aria-label="현재 코드 복사" aria-live="polite">${icon('copy')}복사</button>
        </div>
        <pre tabindex="0" aria-label="JavaScript 코드"><code id="program"></code></pre>
        <div class="result" role="status" aria-live="polite" aria-atomic="true"></div>
      </section>
    </div>
    <div class="takeaway">
      <div class="lesson-text"><span class="hint-icon">${icon('bulb')}</span>
      <div aria-live="polite"><h2></h2><p></p></div></div>
      <button class="action" id="transform">변경 후 보기 ${icon('arrow')}</button>
      <a class="action" id="continue" data-route href="?view=practice">코드 연습하기 ${icon('arrow')}</a>
    </div>
    <div class="lab-foot">
      ${tests()}
      <button id="reset" class="link">${icon('reset')} 탑승권 초기화</button>
    </div>`;
    for (const select of root.querySelectorAll('.fields select')) {
      select.onchange = () => {
        this.pass = makePass({ ...this.pass, [select.name]: select.value });
        write('pass', this.pass);
        this.run();
      };
    }
    const flip = root.querySelector('#flip');
    const code = root.querySelector('#pass-code');
    const image = root.querySelector('.sky');
    const showCode = visible => {
      code.hidden = !visible;
      image.hidden = visible;
      flip.setAttribute('aria-expanded', String(visible));
      flip.querySelector('span').textContent = visible ? '그림 보기' : '객체 보기';
    };
    image.onerror = () => {
      showCode(true);
      flip.querySelector('span').textContent = '그림 다시 시도';
    };
    flip.onclick = () => {
      if (image.complete && !image.naturalWidth) image.src = sky.href;
      showCode(code.hidden);
    };
    if (image.complete && !image.naturalWidth) image.onerror();
    root.querySelector('#typo').onchange = () => this.checkRows();
    root.querySelector('#reset').onclick = () => {
      this.pass = makePass();
      write('pass', undefined);
      root.querySelector('#typo').checked = false;
      this.checkRows();
      this.run();
    };
    for (const button of root.querySelectorAll('[data-mode]')) {
      button.onclick = () => this.setMode(button.dataset.mode);
    }
    root.querySelector('#transform').onclick = () => {
      this.setMode('after');
      root.querySelector('[data-mode="after"]').focus({ preventScroll: true });
      if (matchMedia('(max-width: 760px)').matches) root.querySelector('.transit').scrollIntoView({ block: 'start' });
    };
    wireCopy(root.querySelector('.copy'), () => runnable(this.mode, this.pass));
    this.checkRows();
    this.showCode();
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    const url = new URL(location.href);
    if (mode === 'before') url.searchParams.delete('mode');
    else url.searchParams.set('mode', mode);
    history.replaceState(null, '', url);
    this.showCode();
  }

  showCode() {
    const after = this.mode === 'after';
    const root = this.root;
    for (const btn of root.querySelectorAll('[data-mode]')) {
      btn.setAttribute('aria-pressed', btn.dataset.mode === this.mode);
    }
    root.querySelector('.lab').dataset.version = this.mode;
    root.querySelector('.transit').innerHTML = wires(this.mode);
    root.querySelector('#program').innerHTML = editor(program(this.mode));
    root.querySelector('.takeaway h2').textContent = after
      ? '검사 함수가 탑승권에서 필요한 값을 꺼냅니다.'
      : '호출하는 쪽이 두 값을 꺼내서 건넵니다.';
    root.querySelector('.takeaway p').innerHTML = after
      ? '이미 있는 <code>pass</code> 하나만 넘깁니다. 함수는 편명과 탑승구만 읽고, 좌석은 그대로 둡니다.'
      : '탑승권에서 편명이나 탑승구를 바꿔 보세요. 좌석만 바꾸면 결과는 어떻게 될까요?';
    root.querySelector('#transform').hidden = after;
    root.querySelector('#continue').hidden = !after;
    this.run();
  }

  checkRows() {
    const tests = this.root.querySelector('.tests');
    const typo = tests.querySelector('#typo').checked;
    const rows = typo ? testPasses.map(pass => compare(pass, wrongProperty)) : examples;
    const count = rows.filter(x => x.same).length;
    tests.dataset.typo = String(typo);
    tests.querySelector('tbody').innerHTML = testRows(rows);
    tests.querySelector('summary b').textContent = count + ' / ' + rows.length + ' 일치';
    tests.querySelector('.diagnosis').textContent = typo
      ? '탑승구 A3와 좌석을 비교해 버렸습니다. RF207편의 A3 탑승권 두 장이 잘못 거절됩니다.'
      : '모든 조합에서 변경 전후의 결과가 같습니다.';
    this.markCurrent();
  }

  run() {
    const root = this.root;
    for (const select of root.querySelectorAll('select')) select.value = this.pass[select.name];
    root.querySelector('#pass-code code').innerHTML = declaration(this.pass).split('\n').map(highlight).join('\n');
    const result = compare(this.pass)[this.mode];
    const wrong = [this.pass.flight !== 'RF207' && '편명', this.pass.gate !== 'A3' && '탑승구'].filter(Boolean);
    const slot = root.querySelector('.result');
    slot.dataset.ok = String(result);
    slot.innerHTML = `<span>실행 결과</span><code>${result}</code>
      <b>${icon(result ? 'tick' : 'cross')} ${result ? '편명·탑승구 일치' : wrong.join('·') + ' 불일치'}</b>`;
    this.markCurrent();
  }

  markCurrent() {
    const current = examples.findIndex(row => fields.every(({ key }) => row.pass[key] === this.pass[key]));
    this.root.querySelectorAll('tbody tr').forEach((tr, i) => {
      if (i === current) tr.setAttribute('aria-current', 'true');
      else tr.removeAttribute('aria-current');
    });
  }
}
