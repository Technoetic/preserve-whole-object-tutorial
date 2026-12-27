import { hasUnsavedText } from './session.js';

export function route(url) {
  const args = url.searchParams;
  const view = args.get('view') ?? 'lab';
  const mode = args.get('mode') ?? 'before';
  const task = args.get('task') ?? '1';
  if (args.getAll('view').length > 1 || args.getAll('mode').length > 1 || args.getAll('task').length > 1) return null;
  if (view === 'lab' && !args.has('task') && ['before', 'after'].includes(mode)) return { view, mode };
  if (view === 'practice' && !args.has('mode') && /^[123]$/.test(task)) return { view, task: Number(task) };
  if (view === 'guide' && !args.has('mode') && !args.has('task')) return { view };
  return null;
}

export class Router {
  #turn = 0;
  #screen;

  constructor(root, screens, update) {
    this.root = root;
    this.screens = screens;
    this.update = update;
  }

  start() {
    const initial = new URL(location.href);
    const base = new URL('./', initial);
    if (initial.searchParams.has('_release')) {
      initial.searchParams.delete('_release');
      history.replaceState(null, '', initial);
    }
    history.scrollRestoration = 'manual';
    document.addEventListener('click', event => {
      const link = event.target.closest('a[data-route]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.origin !== base.origin || url.pathname !== base.pathname || url.hash) return;
      event.preventDefault();
      this.go(url, 'push');
    });
    addEventListener('popstate', () => this.go(new URL(location.href), 'pop'));
    const check = () => { if (document.visibilityState === 'visible') this.update.check(); };
    document.addEventListener('visibilitychange', check);
    addEventListener('pageshow', check);
    this.draw(initial);
  }

  async go(url, kind) {
    const turn = ++this.#turn;
    const release = await this.update.due();
    if (turn !== this.#turn) return;
    if (release && !hasUnsavedText()) {
      // A distinct document URL also bypasses GitHub Pages' shared HTML cache.
      url.searchParams.set('_release', release);
      if (kind === 'pop') location.replace(url);
      else location.assign(url);
      return;
    }
    if (kind === 'push' && url.href !== location.href) history.pushState(null, '', url);
    this.draw(url);
  }

  draw(url) {
    const match = route(url);
    this.root.replaceChildren();
    this.#screen = match ? new this.screens[match.view]() : null;
    for (const link of document.querySelectorAll('nav [data-route]')) {
      if (link.dataset.route === match?.view) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    try {
      if (this.#screen) this.#screen.render(this.root, match);
      else this.root.innerHTML = '<section class="message"><h1>페이지를 찾을 수 없습니다.</h1><a class="action" href="./" data-route>탑승권 실험으로 돌아가기</a></section>';
      document.title = (this.#screen?.title ?? '페이지를 찾을 수 없습니다') + ' · 리팩토링 공항';
    } catch {
      document.title = '실습 오류 · 리팩토링 공항';
      this.root.innerHTML = '<section class="message"><h1>실습을 열지 못했습니다.</h1><button class="action">다시 시도</button></section>';
      this.root.querySelector('button').onclick = () => this.draw(new URL(location.href));
    }
    this.root.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
