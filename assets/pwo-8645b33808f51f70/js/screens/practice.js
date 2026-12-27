import { tasks, assess } from '../tasks.js';
import { read, write } from '../session.js';
import { icon, highlight } from '../view.js';

function answerBox(task) {
  let index = 0;
  return task.template.split('\n').map(line => highlight(line).replace(/#/g, () => {
    const i = index++;
    if (task.choices) return '<span class="chosen" id="chosen">?</span>';
    return `<input type="text" class="answer" aria-label="${task.labels[i]}" maxlength="45" spellcheck="false" autocapitalize="none" autocomplete="off" placeholder="빈칸" required>`;
  })).join('\n');
}

function options(task) {
  if (!task.choices) return '';
  return `<fieldset class="choices"><legend class="sr">${task.labels[0]}</legend>${task.choices.map(choice =>
    `<label><input type="radio" name="candidate" value="${choice}"><code>${choice}</code></label>`
  ).join('')}</fieldset>`;
}

export class Practice {
  render(root, { task: number }) {
    const task = tasks[number - 1];
    this.title = '코드 연습 ' + number + ' · ' + task.title;
    const key = 'practice-' + number;
    const prior = read(key);
    const original = task.answers.map((_, i) => typeof prior?.values?.[i] === 'string' ? prior.values[i].slice(0, 45) : '');
    const last = number === tasks.length;
    root.innerHTML = `<div class="intro compact">
      <div><p class="eyebrow">코드 연습 &nbsp; 0${number} / 0${tasks.length}</p>
        <h1>${task.title}</h1><p class="lead">${task.prompt}</p>
      </div>
      <nav class="steps" aria-label="연습 문제 선택">
        ${tasks.map((_, i) => `<a href="?view=practice&task=${i + 1}" data-route
          ${number === i + 1 ? 'aria-current="step"' : ''}
          aria-label="연습 ${i + 1}번">${i + 1}</a>`).join('')}
      </nav>
    </div>
    <form class="practice" novalidate>
      <div class="pair">
        <section class="example">
          <h2>${icon('split')} 변경 전</h2><pre><code>${task.before.split('\n').map(highlight).join('\n')}</code></pre>
        </section>
        <section class="example solve">
          <h2>${icon('box')} 변경 후</h2><pre><code>${answerBox(task)}</code></pre>
          ${options(task)}
        </section>
      </div>
      <div class="answers">
        <div class="buttons">
          <button class="action" type="submit">정답 확인 ${icon('tick')}</button>
          <button type="button" class="link" data-clear>${icon('reset')} 다시 풀기</button>
        </div>
        <p class="feedback" role="status" aria-live="polite"></p>
        <a class="action next" href="${last ? '?view=guide' : '?view=practice&task=' + (number + 1)}" data-route hidden>
          ${last ? '핵심 정리 보기' : '다음 문제'} ${icon('arrow')}</a>
      </div>
      <details class="hint"><summary>${icon('bulb')} 힌트 보기 ${icon('down')}</summary><p>${task.hint}</p></details>
      <p class="storage"></p>
    </form>`;
    const form = root.querySelector('form');
    const inputs = [...form.querySelectorAll('input')];
    const next = form.querySelector('.next');
    const feedback = form.querySelector('.feedback');
    const storage = form.querySelector('.storage');
    const submit = form.querySelector('[type="submit"]');
    const values = () => task.choices ? [form.elements.candidate.value] : inputs.map(input => input.value);
    const syncChoice = () => {
      if (task.choices) form.querySelector('#chosen').textContent = values()[0] || '?';
    };
    const save = passed => {
      const saved = write(key, { values: values(), passed });
      storage.textContent = saved ? '답안은 이 탭에만 보관됩니다.' : '저장 공간을 사용할 수 없어 새로고침하면 답안이 사라집니다.';
    };
    const resetFeedback = () => {
      next.hidden = true;
      submit.hidden = false;
      for (const input of inputs) input.removeAttribute('aria-invalid');
      feedback.textContent = '';
      delete feedback.dataset.ok;
    };
    const grade = (moveFocus = true) => {
      const { correct, message, index } = assess(task, values());
      feedback.dataset.ok = String(correct);
      feedback.textContent = (correct ? '정답입니다. ' : '') + message;
      next.hidden = !correct;
      submit.hidden = correct;
      if (correct && moveFocus) next.focus();
      if (!correct) {
        const field = task.choices ? inputs.find(input => input.checked) || inputs[0] : inputs[index];
        field.setAttribute('aria-invalid', 'true');
        if (moveFocus) field.focus();
      }
      return correct;
    };
    for (const [i, input] of inputs.entries()) {
      if (task.choices) input.checked = input.value === original[0];
      else input.value = original[i];
    }
    syncChoice();
    storage.textContent = original.some(Boolean) ? '이 탭에 보관한 답안을 불러왔습니다.' : '답안은 이 탭에만 보관됩니다.';
    if (prior?.passed) grade(false);
    form.oninput = () => { syncChoice(); resetFeedback(); save(false); };
    form.onsubmit = event => { event.preventDefault(); save(grade()); };
    form.querySelector('[data-clear]').onclick = () => {
      form.reset();
      resetFeedback();
      syncChoice();
      write(key, undefined);
      storage.textContent = '이 문제의 답안을 지웠습니다.';
      inputs[0].focus();
    };
  }
}
