(() => {
  const sections = [...document.querySelectorAll('main > section')];
  const nav = [...document.querySelectorAll('[data-section]')];
  const workPanels = [...document.querySelectorAll('[data-work-panel]')];
  const workNav = [...document.querySelectorAll('[data-work-section]')];
  const aliases = {legacy: 'research', pubs: 'publications', media: 'talks'};
  const worksSection = document.getElementById('works');
  const workNavigation = document.querySelector('.works-navigation');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function markWork(id) {
    workNav.forEach(a => {
      if (a.dataset.workSection === id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  function activate({scroll = false} = {}) {
    const requested = location.hash.slice(1);
    if (requested === 'main' || requested === 'top') {
      // Skip/top links retain the current section; a direct visit starts with Works.
      if (nav.some(a => a.getAttribute('aria-current') === 'page')) {
        gallery?.sync();
        return;
      }
    }
    const id = requested.startsWith('ai-section-') ? 'for-ai' : requested.startsWith('work-') ? 'works' : requested.startsWith('research-') ? 'research' : aliases[requested] || requested || 'works';
    const workId = id === 'research' || id === 'publications' ? id : 'production';
    const sectionId = id === 'research' || id === 'publications' || id === 'production' ? 'works' : id;
    const selected = sections.find(s => s.id === sectionId) || worksSection;
    sections.forEach(s => s.hidden = s !== selected);
    nav.forEach(a => {
      if (a.dataset.section === selected.id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    markWork(workId);
    // All Works categories remain visible; reveal Works before moving to an anchor.
    const deepLink = requested.startsWith('ai-section-') || requested.startsWith('work-') || requested.startsWith('research-');
    const target = deepLink ? document.getElementById(requested) : workPanels.find(p => p.id === id);
    const work = cards.find(card => card === target);
    gallery?.sync(work);
    if (work && gallery) return;
    if (target || scroll) {
      // Switch tabs immediately, even from the end of a long article.
      const smooth = target && scroll && !reducedMotion.matches;
      (target || document.querySelector('#main')).scrollIntoView({block:'start', behavior:smooth ? 'smooth' : 'instant'});
    }
  }
  window.addEventListener('hashchange', () => activate());
  window.addEventListener('popstate', () => activate());
  const sectionLinks = [...nav, ...workNav, ...document.querySelectorAll('[data-section-link]')];
  sectionLinks.forEach(a => a.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || (event.button != null && event.button !== 0)) return;
    event.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    activate({scroll: true});
  }));
  // Follow the reading position without adding history entries during scrolling.
  let scrollFrame = null;
  function trackReading() {
    scrollFrame = null;
    if (worksSection.hidden) return;
    const {top, height} = workNavigation.getBoundingClientRect();
    const threshold = top + height + 28;
    let current = workPanels[0];
    for (const panel of workPanels) {
      if (panel.getBoundingClientRect().top <= threshold) current = panel;
    }
    markWork(current.id);
  }
  function queueTracking() {
    if (scrollFrame === null) scrollFrame = window.requestAnimationFrame(trackReading);
  }
  window.addEventListener('scroll', queueTracking, {passive: true});
  window.addEventListener('resize', queueTracking);
  document.querySelector('.filters').hidden = false;
  const input = document.querySelector('#search');
  const year = document.querySelector('#year');
  const cards = [...document.querySelectorAll('.work')];
  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[-‐‑–−]/g,'');
  const searchText = cards.map(card => normalize(card.dataset.search));
  function filter() {
    const query = normalize(input.value.trim());
    const words = query.split(/\s+/).filter(Boolean);
    let count = 0;
    cards.forEach((card,i) => {
      card.hidden = !(words.every(w => searchText[i].includes(w)) && (year.value === 'all' || card.dataset.year.split(' ').includes(year.value)));
      if (!card.hidden) count++;
    });
    document.querySelector('#result-count').textContent = words.length || year.value !== 'all' ? `${count} / ${cards.length}件` : `${count}件`;
    document.querySelector('#no-results').hidden = count > 0;
  }
  input.addEventListener('input', filter);
  year.addEventListener('change', filter);
  document.querySelector('#reset-search').addEventListener('click', () => {
    input.value = '';
    year.value = 'all';
    filter();
    input.focus();
  });
  // Keep the complete articles usable for print, no JavaScript and browsers without dialogs.
  function setupGallery() {
    const dialog = document.querySelector('#work-dialog');
    if (!dialog?.showModal) return;

    const grid = document.querySelector('.works-grid');
    const preview = document.querySelector('#work-preview');
    const previous = dialog.querySelector('[data-previous]');
    const next = dialog.querySelector('[data-next]');
    const dismiss = dialog.querySelector('[data-close]');
    const detail = dialog.querySelector('.work-detail');
    const count = dialog.querySelector('.work-position');
    const trigger = card => card.querySelector('.work-image');
    const visible = () => cards.filter(card => !card.hidden);
    let current, hovered, timer;
    let suppressFocus = false;

    function hidePreview() {
      clearTimeout(timer);
      if (hovered) {
        trigger(hovered).removeAttribute('aria-describedby');
        hovered.classList.remove('previewing');
        hovered = null;
      }
      preview.hidden = true;
    }

    function node(tag, className, text) {
      const el = document.createElement(tag);
      el.className = className;
      el.textContent = text;
      return el;
    }

    function copyInfo(card, expanded) {
      const date = node('div', 'work-date', card.querySelector('.work-meta').textContent);
      if (!expanded) date.append(node('span', '', 'クリックで拡大'));
      const heading = node(expanded ? 'h2' : 'h3', '', card.querySelector('h3 a').firstChild.textContent);
      if (expanded) heading.id = 'detail-title';
      const fields = expanded ? ['.role', '.description', '.tags', '.source'] : ['.role', '.description'];
      return [date, heading, ...fields.map(selector => card.querySelector(selector).cloneNode(true))];
    }

    // Keep the hovered picture visible, including the first and last columns.
    function showPreview(card) {
      if (dialog.open || worksSection.hidden || card.hidden) return;
      const r = trigger(card).getBoundingClientRect();
      const toolbarBottom = workNavigation.getBoundingClientRect().bottom;
      if (r.bottom <= toolbarBottom || r.top >= window.innerHeight) return;
      const gap = parseFloat(getComputedStyle(grid).columnGap);
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const right = width - r.right >= r.left;
      const space = (right ? width - r.right : r.left) - gap - 10;
      const beside = space >= 315;
      const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
      preview.className = beside ? (right ? 'right' : 'left') : '';
      preview.style.width = (beside ? Math.min(space, 520, Math.max(365, r.width * 1.65)) : Math.min(width - 20, 440)) + 'px';
      preview.replaceChildren(...copyInfo(card, false));
      preview.hidden = false;
      if (preview.offsetHeight > height - toolbarBottom - 24) preview.classList.add('short');
      if (preview.offsetHeight > height - toolbarBottom - 24) preview.querySelector('.description').remove();
      const h = preview.offsetHeight;
      const w = preview.offsetWidth;
      let x = right ? r.right + gap : r.left - gap - w;
      let y = r.top + (r.height - h) / 2;
      if (!beside) {
        x = clamp(r.left, 10, width - w - 10);
        y = height - r.bottom > r.top - toolbarBottom ? r.bottom + gap : r.top - gap - h;
      }
      y = clamp(y, toolbarBottom + 8, height - h - 8);
      preview.style.left = Math.round(x) + 'px';
      preview.style.top = Math.round(y) + 'px';
      preview.style.setProperty('--pointer', clamp(r.top + r.height / 2 - y, 16, h - 16) + 'px');
      hovered = card;
      card.classList.add('previewing');
      trigger(card).setAttribute('aria-describedby', preview.id);
    }

    function schedule(card, delay) {
      hidePreview();
      timer = setTimeout(() => showPreview(card), delay);
    }

    function display(card) {
      hidePreview();
      const list = visible();
      const index = list.indexOf(card);
      if (index === -1) return;
      current = card;
      const figure = document.createElement('figure');
      const image = card.querySelector('img, .image-error').cloneNode(true);
      image.loading = 'eager';
      figure.append(image);
      const credit = card.querySelector('figcaption');
      if (credit) figure.append(credit.cloneNode(true));
      const text = document.createElement('div');
      text.append(...copyInfo(card, true));
      detail.replaceChildren(figure, text);
      count.textContent = (index + 1) + ' / ' + list.length;
      previous.disabled = next.disabled = list.length < 2;
      if (!dialog.open) {
        dialog.showModal();
        dismiss.focus({preventScroll: true});
      }
      dialog.scrollTop = 0;
    }

    function turn(step) {
      const list = visible();
      if (list.length < 2) return;
      const card = list[(list.indexOf(current) + step + list.length) % list.length];
      history.replaceState(history.state, '', '#' + card.id);
      display(card);
    }

    function closeDetail() {
      if (history.state?.gallery) {
        history.back();
      } else {
        history.replaceState(null, '', '#works');
        sync();
      }
    }

    function sync(card) {
      hidePreview();
      if (card) {
        // A shared URL must remain reachable even after filtering the list.
        if (card.hidden) {
          input.value = '';
          year.value = 'all';
          filter();
        }
        if (!dialog.open || current !== card) display(card);
      } else if (dialog.open) {
        suppressFocus = true;
        dialog.close();
        suppressFocus = false;
        current = null;
      }
    }

    for (const card of cards) {
      const link = trigger(card);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = link.className;
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-label', card.querySelector('h3 a').firstChild.textContent + 'の詳細を開く');
      button.append(...link.childNodes);
      link.replaceWith(button);
      button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') schedule(card, 150);
      });
      button.addEventListener('pointerleave', hidePreview);
      button.addEventListener('blur', hidePreview);
      button.addEventListener('focus', () => {
        if (!suppressFocus && button.matches(':focus-visible')) schedule(card, 70);
      });
      button.addEventListener('click', () => {
        history.pushState({gallery: true}, '', '#' + card.id);
        display(card);
      });
    }
    grid.classList.add('gallery');
    previous.addEventListener('click', () => turn(-1));
    next.addEventListener('click', () => turn(1));
    dismiss.addEventListener('click', closeDetail);
    dialog.addEventListener('click', event => {
      if (event.target === dialog) closeDetail();
    });
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeDetail();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        turn(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') hidePreview();
    });
    // Tab can scroll a newly focused thumbnail into view after the focus event.
    window.addEventListener('scroll', () => {
      if (hovered) hidePreview();
      const focused = grid.querySelector('button:focus-visible');
      if (focused && !dialog.open) schedule(focused.closest('.work'), 90);
    }, {passive: true});
    window.addEventListener('resize', hidePreview);
    window.addEventListener('blur', hidePreview);
    return {sync};
  }


  const gallery = setupGallery();
  activate();
  document.querySelectorAll('img').forEach(img => {
    const fallback = () => {
      const text = document.createElement('span');
      text.className = 'image-error';
      text.textContent = `${img.alt} — 作品紹介を見る ↗`;
      img.replaceWith(text);
    };
    img.addEventListener('error', fallback, {once: true});
    if (img.complete && img.naturalWidth === 0) fallback();
  });
})();
