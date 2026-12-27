import { Api } from './api.js';
import { Update } from './update.js';
import { Router } from './router.js';
import { hasUnsavedText } from './session.js';
import { Lab } from './screens/lab.js';
import { Practice } from './screens/practice.js';
import { Guide } from './screens/guide.js';

const build = document.querySelector('meta[name="webapp-build"]').content;
const notice = document.querySelector('#notice');
const update = new Update(new Api(), build, ready => {
  notice.hidden = !ready || hasUnsavedText();
  notice.textContent = '다음 화면에서 새 버전이 열립니다. 연습 답안은 이 탭에 유지됩니다.';
});
const screens = { lab: Lab, practice: Practice, guide: Guide };
new Router(document.querySelector('main'), screens, update).start();
