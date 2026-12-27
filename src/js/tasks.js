export const tasks = [
  {
    title: '어떤 인수를 넘길까요?',
    prompt: 'check는 이제 탑승권 하나를 받습니다. 호출할 때 괄호 안에 넣을 변수 이름을 적어 보세요.',
    before: 'check(pass.flight, pass.gate);',
    template: 'check(#);',
    answers: ['pass'],
    labels: ['check에 넘길 인수'],
    hint: '두 값의 점 앞에 있는 공통 이름을 찾아보세요.',
    why: 'pass를 그대로 건네면 호출하는 쪽에서 두 속성을 따로 읽지 않아도 됩니다.'
  },
  {
    title: '함수 안에서 값을 꺼내세요',
    prompt: '매개변수가 pass 하나로 바뀌었습니다. 두 칸에 편명과 탑승구를 읽는 표현식을 각각 적어 보세요.',
    before: 'function check(flight, gate) {\n  return flight === "RF207"\n      && gate === "A3";\n}',
    template: 'function check(pass) {\n  return # === "RF207"\n      && # === "A3";\n}',
    answers: ['pass.flight', 'pass.gate'],
    labels: ['편명을 읽는 표현식', '탑승구를 읽는 표현식'],
    hint: '탑승권 pass에서 좌석을 읽는 표현식은 pass.seat입니다. 편명은 flight, 탑승구는 gate입니다.',
    why: '두 비교식은 같은 값으로 검사합니다. 속성을 읽는 위치만 함수 안으로 옮겼습니다.'
  },
  {
    title: '어디까지 넘기면 될까요?',
    prompt: '예약 booking에는 탑승권 pass와 결제 정보가 있습니다. check가 그대로 쓸 수 있는 탑승권을 골라 보세요.',
    before: 'check(\n  booking.pass.flight,\n  booking.pass.gate\n);',
    template: 'check(#);',
    answers: ['booking.pass'],
    labels: ['예약에서 꺼낼 객체'],
    choices: ['booking', 'booking.pass', 'booking.pass.gate'],
    hint: 'check는 받은 객체에서 .flight와 .gate를 읽습니다. 두 속성이 함께 있는 곳은 어디일까요?',
    why: '두 값은 booking.pass에 있습니다. check는 예약이나 결제 정보의 구조를 알 필요가 없습니다.'
  }
];

// Accept simple equivalent property notation without ever executing a learner's input.
export function normalized(text) {
  let value = text.trim();
  while (value.startsWith('(') && value.endsWith(')')) value = value.slice(1, -1).trim();
  return value.replace(/\s*\[\s*(['"])([a-zA-Z]+)\1\s*\]/g, '.$2').replace(/\s*\.\s*/g, '.');
}

export function assess(task, values) {
  const index = task.answers.findIndex((answer, i) => normalized(values[i] ?? '') !== answer);
  if (index === -1) return { correct: true, message: task.why };
  const value = normalized(values[index] ?? '');
  let message = '값을 어디서 꺼내는지 다시 살펴보세요.';
  if (!value) message = task.choices ? '보기에서 하나를 골라 보세요.' : '빈칸에 코드를 적어 보세요.';
  else if (task.choices) message = value === 'booking'
    ? '예약의 .flight와 .gate는 비어 있습니다. 두 속성이 있는 더 작은 객체가 필요합니다.'
    : '탑승구 하나만 받으면 편명을 확인할 수 없습니다.';
  else if (task.answers.length === 2) message = index === 0
    ? '첫 칸에는 탑승권에서 편명을 읽는 표현식이 필요합니다.'
    : '두 번째 칸에는 탑승권에서 탑승구를 읽는 표현식이 필요합니다.';
  else if (value.includes(',')) message = '아직 두 값을 나눠서 건네고 있습니다. 두 값이 들어 있는 객체 하나를 찾아보세요.';
  else if (value.startsWith('{')) message = '새 객체를 만들지 않고 이미 가진 탑승권을 쓸 수 있습니다.';
  else if (value.startsWith('check(')) message = '바깥의 check( )는 이미 써 두었습니다. 괄호 안만 채우세요.';
  else if (/^["']/.test(value)) message = '따옴표를 쓰면 문자열을 넘깁니다. 객체를 가리키는 변수 이름만 적어 보세요.';
  return { correct: false, message, index };
}
