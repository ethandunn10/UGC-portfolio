// 1. Build the video cards from videos.js. Each starts as a light poster
//    image; tapping it swaps in the real Instagram embed (so the page stays fast).
(() => {
  const list = document.getElementById('video-list');
  const videos = window.VIDEOS || [];
  if (!list) return;

  const reelId = (url) => (url.match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/) || [])[1];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const play = '<svg class="icon" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';

  list.innerHTML = videos.map((v, i) => {
    const id = reelId(v.url);
    const views = v.views
      ? `<p class="video-views"><strong>${esc(v.views)}</strong> views</p>`
      : '';
    return `
      <li class="video reveal">
        <button class="video-frame" type="button" data-id="${esc(id || '')}" aria-label="Play video ${i + 1}: ${esc(v.text)}">
          <img src="${esc(v.poster)}" alt="" width="360" height="640" loading="lazy" decoding="async">
          <span class="reel-play">${play}</span>
        </button>
        <div class="video-meta">
          ${views}
          <p class="video-text">${esc(v.text)}</p>
          <a class="reel-ig" href="${esc(v.url)}" target="_blank" rel="noopener">Watch on Instagram <span aria-hidden="true">&#8599;</span></a>
        </div>
      </li>`;
  }).join('');

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('button.video-frame');
    if (!btn || !btn.dataset.id) return;
    const box = document.createElement('div');
    box.className = 'video-frame is-embed';
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.instagram.com/reel/${btn.dataset.id}/embed/`;
    iframe.title = btn.getAttribute('aria-label').replace(/^Play /, '');
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; web-share';
    iframe.setAttribute('scrolling', 'no');
    iframe.setAttribute('allowfullscreen', '');
    box.appendChild(iframe);
    btn.replaceWith(box);
  });

  // Instagram's embed reports its real height; size the frame to fit it.
  window.addEventListener('message', (e) => {
    if (!/^https:\/\/www\.instagram\.com$/.test(e.origin)) return;
    let data = e.data;
    try { if (typeof data === 'string') data = JSON.parse(data); } catch { return; }
    const h = data && data.type === 'MEASURE' && data.details && data.details.height;
    if (!h) return;
    document.querySelectorAll('.video-frame.is-embed iframe').forEach((f) => {
      if (f.contentWindow === e.source) f.parentElement.style.height = `${Math.ceil(h)}px`;
    });
  });
})();

// 2. Header: transparent at the top, white with a thin line once you scroll.
(() => {
  const header = document.querySelector('.site-header');
  const sentinel = document.querySelector('.scroll-sentinel');
  if (!header || !sentinel) return;
  new IntersectionObserver(([e]) => header.classList.toggle('is-scrolled', !e.isIntersecting)).observe(sentinel);
})();
