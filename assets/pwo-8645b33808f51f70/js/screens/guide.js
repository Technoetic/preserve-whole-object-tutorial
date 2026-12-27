import { icon } from '../view.js';

export class Guide {
  title = '핵심 정리 · 객체 통째로 넘기기';

  render(root) {
    root.innerHTML = `<div class="intro compact">
      <div><p class="eyebrow">Preserve Whole Object</p>
      <h1>필요한 값을 어디서 꺼낼까?</h1>
      <p class="lead">한 객체에서 여러 값을 꺼내 같은 함수에 보낸다면, 그 객체를 그대로 넘겨 보세요.</p></div>
      <button type="button" class="link print">${icon('print')} 인쇄</button>
    </div>
    <div class="recap">
      <div class="before-after">
        <div><h2>변경 전</h2><code>check(<em>pass.flight</em>, <em>pass.gate</em>);</code><p>호출하는 쪽마다 탑승권에서 같은 두 값을 꺼냅니다.</p></div>
        ${icon('arrow')}
        <div><h2>변경 후</h2><code>check(<em>pass</em>);</code><p>검사 함수 한 곳에서 필요한 값을 읽습니다.</p></div>
      </div>
      <div class="notes">
        <section>
          <h2>${icon('check')} 적용하기 좋은 때</h2>
          <p>여러 곳에서 같은 탑승권 속성을 꺼내고, 검사 함수가 탑승권을 다루는 게 자연스러울 때입니다.</p>
          <p>다음에 좌석까지 확인해야 한다면 <code>check</code> 안에서 <code>pass.seat</code>를 읽으면 됩니다. <code>check(pass)</code>라고 쓴 곳은 그대로 둡니다.</p>
        </section>
        <section>
          <h2>${icon('split')} 그대로 두어도 좋은 때</h2>
          <p>단순히 두 문자열을 비교하는 범용 함수라면 탑승권 구조까지 알 필요가 없습니다. 객체를 넘기면 이 함수도 속성 이름에 의존합니다.</p>
          <p>결제 정보가 든 <code>booking</code>까지 넘기지 않아도 됩니다. 검사에 맞는 단위는 <code>booking.pass</code>입니다.</p>
        </section>
      </div>
      <section class="procedure">
        <h2>실제 코드에 적용하는 순서</h2>
        <ol>
          <li>일치와 불일치 사례를 골라 현재 결과를 테스트로 남깁니다.</li>
          <li>객체를 받는 함수를 추가하고, 그 안에서 속성을 읽어 기존 함수에 넘깁니다.</li>
          <li>호출부를 하나씩 새 함수로 옮기며 매번 테스트합니다.</li>
          <li>기존 함수를 쓰는 곳이 없으면 검사 로직을 새 함수로 옮기고 이전 함수를 정리합니다.</li>
        </ol>
        <p>속성을 읽을 때 값이 바뀌는 getter나 중간에 수정되는 객체라면, 읽는 시점과 순서도 확인하세요.</p>
      </section>
      <div class="end-row">
        <a data-route href="?view=practice" class="link">${icon('back')} 코드 연습</a>
        <a data-route href="?mode=after" class="action">변경 후 다시 보기 ${icon('arrow')}</a>
      </div>
    </div>`;
    root.querySelector('.print').onclick = () => window.print();
  }
}
