(() => {
  'use strict';
  // Keep old bookmarks, including relative file: links and query parameters.
  function openChapter() {
    if (!/^#(0[1-9]|1[01])$/.test(location.hash)) return false;
    location.replace('./history.html' + location.search + location.hash);
    return true;
  }
  if (openChapter()) return;
  window.addEventListener('hashchange', openChapter);

  // The readers own their own bookmarks. The catalog never writes to storage
  // and never starts sound, even when resuming an existing chapter.
  function showBookmarks() {
    const past = document.querySelector('.past');
    const future = document.querySelector('.future');
    let last = '', position = '', space;
    try {
      last = localStorage.getItem('archive2126.last') || '';
      position = localStorage.getItem('f2126.reis.position') || '';
      space = JSON.parse(localStorage.getItem('archive2126.space.v1') || 'null');
    } catch { /* Private or local browsing can disable storage. */ }
    const chapter = /^(?:[0-9]|10)$/.test(last) ? Number(last) + 1 : 0;
    past.setAttribute('href', './history.html' + (chapter ? '#' + String(chapter).padStart(2, '0') : ''));
    past.querySelector('.place').textContent = chapter ? 'К главе ' + chapter + ' из 11' : '11 глав';
    const match = /^([0-5])\|(\d+(?:\.\d+)?)$/.exec(position);
    const seconds = [142.65, 145.31, 133.38, 136.48, 126.45, 173.92];
    const scene = match && Number(match[2]) <= seconds[Number(match[1])] + .1 ? Number(match[1]) + 1 : 0;
    future.setAttribute('href', './future.html' + (scene ? '#cinemaResume' : ''));
    future.querySelector('.place').textContent = scene ? 'К сцене ' + scene + ' из 6' : '6 сцен';
    const started = space?.started === true && !space.complete && typeof space.scene === 'string' &&
      Number.isInteger(space.line) && space.line >= 0 && Array.isArray(space.history) && Array.isArray(space.allies);
    document.querySelector('.space .place').textContent = started ? 'Продолжить' : 'Ваши решения';
  }
  window.addEventListener('DOMContentLoaded', showBookmarks);
  window.addEventListener('pageshow', event => { if (event.persisted && !openChapter()) showBookmarks(); });
  window.addEventListener('storage', showBookmarks);
})();
