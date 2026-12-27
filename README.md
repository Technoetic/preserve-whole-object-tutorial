# 객체 통째로 넘기기 · 리팩토링 공항

제주행 탑승권 한 장으로 마틴 파울러의 [Preserve Whole Object](https://refactoring.com/catalog/preserveWholeObject.html)를 연습합니다.

[탑승권 실험](https://technoetic.github.io/preserve-whole-object-tutorial/) · [변경 후](https://technoetic.github.io/preserve-whole-object-tutorial/?mode=after) · [코드 연습](https://technoetic.github.io/preserve-whole-object-tutorial/?view=practice) · [핵심 정리](https://technoetic.github.io/preserve-whole-object-tutorial/?view=guide)

![김포에서 제주로 향하는 여객기](src/art/jeju.webp)

## 오늘의 질문

탑승권에서 편명과 탑승구를 누가 꺼내야 할까요?

```js
// 변경 전
check(pass.flight, pass.gate);
function check(flight, gate) {
  return flight === "RF207" && gate === "A3";
}
```

```js
// 변경 후
check(pass);
function check(pass) {
  return pass.flight === "RF207" && pass.gate === "A3";
}
```

여러 호출부에서 같은 값을 꺼낸다면 이미 가지고 있는 `pass`를 그대로 넘길 수 있습니다. 이제 `check`가 필요한 속성을 읽습니다. 이 함수가 탑승권 구조를 알게 된다는 점도 함께 고려합니다.

## 직접 해 보기

1. 김포발 제주행 탑승권에서 좌석만 바꿔 보세요. 이어서 탑승구를 B7로 바꾸고 결과를 확인합니다.
2. **pass 객체 보기**를 눌러 같은 탑승권을 코드로 읽고, **변경 후**를 눌러 인수의 수와 속성을 읽는 위치를 비교합니다. **복사**에는 탑승권 선언과 실행 결과를 출력하는 코드가 포함됩니다.
3. **변경 전후 결과 비교**를 펼치면 두 함수가 여덟 가지 탑승권을 검사합니다. 비교표에서만 탑승구 대신 좌석을 읽게 하고 어떤 두 사례가 실패하는지 찾아보세요.
4. **코드 연습**에서 호출부, 함수 내부, 예약에 포함된 탑승권을 차례로 다룹니다. **핵심 정리**에서 적용할 때와 그대로 둘 때를 비교하고 인쇄할 수 있습니다.

탑승권과 노선은 학습용 예시이며 실제 탑승 허가에 쓰는 프로그램이 아닙니다. 좌석은 검사와 무관한 속성입니다. 답안은 정해진 짧은 표현식과 대조하며 사용자 입력을 코드로 실행하지 않습니다. 실습 값은 현재 탭의 `sessionStorage`에만 보관합니다.

## 로컬에서 실행

Node.js 22 이상에서 별도 패키지 설치 없이 실행할 수 있습니다.

```sh
npm test
npm run build
npm start
```

[로컬 실습](http://127.0.0.1:8963/preserve-whole-object-tutorial/)을 엽니다. 시작할 때도 빌드합니다. `node scripts/server.mjs 9000`처럼 포트를 지정할 수 있습니다.

- `src/js/flight.js`에 두 검사 함수와 비교표용 잘못된 예제가 있습니다.
- `src/js/tasks.js`는 문제와 채점을, `src/js/screens/`는 세 화면을 담당합니다.
- `test/`에서 예제의 실제 실행, 채점, 경로, 버전 확인, 정적 파일과 롤백을 검사합니다.
- `scripts/build.mjs`는 소스와 자산을 읽어 빌드 ID를 정하고 `dist/`를 생성합니다. `assets.json`에 배포 파일별 SHA-256을 기록합니다.

## GitHub Pages

소스는 `main`에, 정적 파일은 `gh-pages` 루트에 둡니다. 배포 시 기존 `gh-pages` 작업 폴더에 빌드 결과를 덧씁니다. 이전 빌드의 `assets/` 하위 폴더는 열린 탭과 롤백을 위해 보존합니다. 다른 예제의 소스나 테스트 결과를 게시 폴더에 넣지 않습니다.

[webapp7](https://github.com/Technoetic/webapp7/tree/v0.7.2)의 화면 분리와 버전 처리 원칙을 적용했습니다. 각 화면은 경로 하위에서 쿼리로 열리므로 새로고침해도 주소가 유지됩니다. GitHub Pages의 캐시 정책을 고려해 버전 확인에는 매번 다른 주소를 씁니다. 배포가 확인되면 다음 화면 이동 때 해당 빌드 주소로 문서를 열고 주소 요소를 정리합니다. 응답이 늦거나 실패하면 현재 버전에서 학습을 계속합니다.

## 출처

- 마틴 파울러의 [리팩토링 카탈로그](https://refactoring.com/catalog/preserveWholeObject.html)에서 다루는 기법을 이 튜토리얼을 위해 새로 쓴 예제에 적용했습니다.
- 제주행 항공기 그림은 이 프로젝트를 위해 생성했습니다. [전체 프롬프트](artwork/jeju.txt)와 [웹용 그림](src/art/jeju.webp)을 함께 제공합니다.
- 글꼴은 [Pretendard](licenses/pretendard.txt)에서 필요한 글자만 추린 DepartureLab과 [JetBrains Mono](licenses/jetbrains-mono.txt)입니다. [webapp7 라이선스](licenses/webapp7.txt)도 포함했습니다.
