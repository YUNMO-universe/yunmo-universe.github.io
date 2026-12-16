(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Theme --------------------------------------------------------------- */

  const themeButtons = document.querySelectorAll('[data-theme-toggle]');

  function readStoredTheme() {
    try {
      return localStorage.getItem('yunmo-theme-v2');
    } catch (error) {
      return null;
    }
  }

  function writeStoredTheme(theme) {
    try {
      localStorage.setItem('yunmo-theme-v2', theme);
    } catch (error) {
      /* storage unavailable; the current page still switches theme */
    }
  }

  function syncThemeButtons() {
    const dark = root.dataset.theme === 'dark';
    themeButtons.forEach(button => {
      button.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
      button.setAttribute('title', dark ? '切换到浅色模式' : '切换到深色模式');
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#05100e' : '#f5fbf9');
  }

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (persist) writeStoredTheme(theme);
    syncThemeButtons();
    window.dispatchEvent(new CustomEvent('yunmo-theme-change', { detail: { theme } }));
  }

  function toggleTheme() {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => applyTheme(next, true);

    if (document.startViewTransition && !reduceMotion.matches) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }

  themeButtons.forEach(button => button.addEventListener('click', toggleTheme));
  syncThemeButtons();

  /* Header state -------------------------------------------------------- */

  const header = document.querySelector('[data-site-header]');
  let ticking = false;

  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 36);
    ticking = false;
  }

  if (header) {
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateHeader);
      }
    }, { passive: true });
    updateHeader();
  }

  /* Dialogs ------------------------------------------------------------- */

  const menuDialog = document.getElementById('site-menu');
  const searchDialog = document.getElementById('site-search');
  const searchInput = document.getElementById('search-input');

  function closeAllDialogs() {
    [menuDialog, searchDialog].forEach(dialog => {
      if (dialog && dialog.open) dialog.close();
    });
  }

  function openDialog(dialog) {
    if (!dialog || dialog.open) return;
    if (menuDialog && menuDialog.open && dialog !== menuDialog) menuDialog.close();
    if (searchDialog && searchDialog.open && dialog !== searchDialog) searchDialog.close();
    dialog.showModal();
    document.body.classList.add('dialog-open');
    if (dialog === searchDialog) loadSearchIndex().catch(() => {});
  }

  if (menuDialog) {
    document.querySelectorAll('[data-menu-open]').forEach(button => {
      button.addEventListener('click', () => openDialog(menuDialog));
    });
    menuDialog.querySelectorAll('[data-menu-close]').forEach(button => {
      button.addEventListener('click', () => menuDialog.close());
    });
    menuDialog.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => menuDialog.close());
    });
    menuDialog.addEventListener('click', event => {
      if (event.target === menuDialog) menuDialog.close();
    });
  }

  if (searchDialog) {
    document.querySelectorAll('[data-search-open]').forEach(button => {
      button.addEventListener('click', () => {
        if (menuDialog && menuDialog.open) menuDialog.close();
        openDialog(searchDialog);
      });
    });
    searchDialog.querySelectorAll('[data-search-close]').forEach(button => {
      button.addEventListener('click', () => searchDialog.close());
    });
    searchDialog.addEventListener('click', event => {
      if (event.target === searchDialog) searchDialog.close();
    });
    searchDialog.addEventListener('close', () => {
      if (!menuDialog || !menuDialog.open) document.body.classList.remove('dialog-open');
    });
  }

  if (menuDialog) {
    menuDialog.addEventListener('close', () => {
      if (!searchDialog || !searchDialog.open) document.body.classList.remove('dialog-open');
    });
  }

  window.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (searchDialog) openDialog(searchDialog);
      return;
    }

    if (event.key === 'Escape') {
      if (searchDialog && searchDialog.open) {
        event.preventDefault();
        searchDialog.close();
      } else if (menuDialog && menuDialog.open) {
        event.preventDefault();
        menuDialog.close();
      }
    }
  });

  /* Search -------------------------------------------------------------- */

  let searchIndex = null;
  let searchIndexPromise = null;
  let searchTimer = 0;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function normalize(value) {
    return String(value || '').toLowerCase();
  }

  function getSearchEntries(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.data)) return data.data;
    if (data && Array.isArray(data.entries)) return data.entries;
    return [];
  }

  function cleanText(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function loadSearchIndex() {
    if (searchIndex) return Promise.resolve(searchIndex);
    if (searchIndexPromise) return searchIndexPromise;

    const path = searchDialog ? searchDialog.dataset.searchIndex || '/search.json' : '/search.json';
    searchIndexPromise = fetch(path)
      .then(response => {
        if (!response.ok) throw new Error(`Search index request failed: ${response.status}`);
        return response.json();
      })
      .then(data => {
        searchIndex = getSearchEntries(data).map(item => ({
          title: cleanText(item.title),
          url: item.url || '#',
          content: cleanText(item.content),
          categories: (item.categories || []).map(cleanText),
          tags: (item.tags || []).map(cleanText)
        }));
        return searchIndex;
      })
      .catch(error => {
        searchIndexPromise = null;
        throw error;
      });

    return searchIndexPromise;
  }

  function highlightText(value, terms) {
    const text = String(value || '');
    if (!terms.length) return escapeHtml(text);
    const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi');
    return text.split(pattern).map((part, index) => index % 2 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)).join('');
  }

  function snippet(text, terms) {
    const clean = cleanText(text);
    const lower = clean.toLowerCase();
    const index = terms.map(term => lower.indexOf(term)).filter(value => value >= 0).sort((a, b) => a - b)[0];
    if (index === undefined) return clean.slice(0, 148) + (clean.length > 148 ? '…' : '');
    const start = Math.max(0, index - 48);
    const end = Math.min(clean.length, index + 112);
    return `${start > 0 ? '…' : ''}${clean.slice(start, end)}${end < clean.length ? '…' : ''}`;
  }

  function renderSearchResults(results, query) {
    if (!searchDialog) return;
    const container = searchDialog.querySelector('[data-search-results]');
    const status = searchDialog.querySelector('[data-search-status]');
    if (!container || !status) return;

    if (!query) {
      status.textContent = '输入关键词开始搜索';
      container.innerHTML = '';
      return;
    }

    if (!results.length) {
      status.textContent = `没有找到「${query}」相关的内容`;
      container.innerHTML = '';
      return;
    }

    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    status.textContent = `找到 ${results.length} 篇相关文章`;
    container.innerHTML = results.map(item => `
      <a class="search-result" href="${escapeHtml(item.url)}">
        <h3 class="search-result__title">${highlightText(item.title, terms)}</h3>
        <p class="search-result__snippet">${highlightText(snippet(item.content, terms), terms)}</p>
      </a>
    `).join('');

    container.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => searchDialog.close());
    });
  }

  function runSearch() {
    if (!searchInput || !searchDialog) return;
    const query = searchInput.value.trim();
    const status = searchDialog.querySelector('[data-search-status]');
    const resultsContainer = searchDialog.querySelector('[data-search-results]');

    if (!query) {
      renderSearchResults([], '');
      return;
    }

    if (status) status.textContent = '正在搜索…';

    loadSearchIndex()
      .then(entries => {
        const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
        const results = entries.map(item => {
          const title = item.title.toLowerCase();
          const content = item.content.toLowerCase();
          const tags = item.tags.join(' ').toLowerCase();
          const categories = item.categories.join(' ').toLowerCase();
          const haystack = `${title} ${content} ${tags} ${categories}`;
          if (!terms.every(term => haystack.includes(term))) return null;
          let score = 0;
          for (const term of terms) {
            if (title.includes(term)) score += 20;
            if (tags.includes(term)) score += 8;
            if (categories.includes(term)) score += 6;
            if (content.includes(term)) score += 2;
            score += Math.min(content.split(term).length - 1, 6);
          }
          return { ...item, score };
        }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 8);

        renderSearchResults(results, query);
      })
      .catch(() => {
        if (status) status.textContent = '搜索索引暂时不可用，请稍后再试';
        if (resultsContainer) resultsContainer.innerHTML = '';
      });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(runSearch, 120);
    });
  }

  if (searchDialog) {
    searchDialog.dataset.searchIndex = searchDialog.dataset.searchIndex || '/search.json';
    searchDialog.addEventListener('close', () => {
      if (searchInput) {
        searchInput.value = '';
        if (searchDialog.querySelector('[data-search-results]')) {
          searchDialog.querySelector('[data-search-results]').innerHTML = '';
        }
        if (searchDialog.querySelector('[data-search-status]')) {
          searchDialog.querySelector('[data-search-status]').textContent = '';
        }
      }
    });
  }


  /* Reading progress + active TOC --------------------------------------- */

  const progressBar = document.querySelector('[data-reading-progress]');
  const postArticle = document.querySelector('.article');

  function updateReadingProgress() {
    if (!progressBar || !postArticle) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progressBar.style.width = `${ratio * 100}%`;
  }

  if (postArticle) {
    let progressTicking = false;
    window.addEventListener('scroll', () => {
      if (!progressTicking) {
        progressTicking = true;
        requestAnimationFrame(() => {
          updateReadingProgress();
          progressTicking = false;
        });
      }
    }, { passive: true });
    window.addEventListener('resize', updateReadingProgress);
    updateReadingProgress();
  }

  const tocLinks = Array.from(document.querySelectorAll('.article__toc .toc-link, .toc-mobile .toc-link'));
  if (tocLinks.length) {
    const headings = Array.from(document.querySelectorAll('.post-content h2[id], .post-content h3[id], .post-content h4[id]'));
    let tocTicking = false;

    const updateToc = () => {
      let activeId = headings.length ? headings[0].id : '';
      const threshold = window.innerHeight * 0.4;

      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= threshold) activeId = heading.id;
        else break;
      }

      tocLinks.forEach(link => {
        const target = decodeURIComponent((link.getAttribute('href') || '').replace(/^#/, ''));
        const active = target === activeId;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      tocTicking = false;
    };

    if (headings.length) {
      window.addEventListener('scroll', () => {
        if (!tocTicking) {
          tocTicking = true;
          requestAnimationFrame(updateToc);
        }
      }, { passive: true });
      window.addEventListener('resize', updateToc);
      updateToc();
    }
  }

  /* Copy code ----------------------------------------------------------- */

  document.querySelectorAll('.post-content pre').forEach(pre => {
    if (pre.closest('.code-block')) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const button = document.createElement('button');
    button.className = 'copy-button';
    button.type = 'button';
    button.textContent = '复制';
    button.setAttribute('aria-label', '复制代码');
    wrapper.appendChild(button);

    button.addEventListener('click', async () => {
      const code = (pre.querySelector('code') || pre).innerText;
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = '已复制';
      } catch (error) {
        button.textContent = '复制失败';
      }
      window.setTimeout(() => { button.textContent = '复制'; }, 1600);
    });
  });

  /* Hero signal field -------------------------------------------------- */

  const heroField = document.querySelector('[data-hero-field]');
  const heroSection = document.querySelector('.hero');

  if (heroField && heroSection) {
    const context = heroField.getContext('2d');

    if (context) {
      const lightPalette = { a: [11, 148, 148], b: [37, 99, 235] };
      const darkPalette = { a: [56, 211, 196], b: [122, 167, 255] };
      const pointer = { active: false, x: -9999, y: -9999 };
      const startTime = performance.now();
      let width = 0;
      let height = 0;
      let rafId = 0;
      let lastFrame = 0;
      let fieldVisible = true;

      const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
      const smoothstep = (edge0, edge1, value) => {
        const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
        return t * t * (3 - 2 * t);
      };
      const mixChannel = (a, b, t) => Math.round(a + (b - a) * t);

      const resizeField = () => {
        const rect = heroField.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        heroField.width = Math.max(1, Math.round(width * dpr));
        heroField.height = Math.max(1, Math.round(height * dpr));
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const drawField = elapsed => {
        if (!width || !height) return;

        const dark = root.dataset.theme === 'dark';
        const palette = dark ? darkPalette : lightPalette;
        const gap = width < 720 ? 24 : 30;
        const fadeStart = width < 720 ? 0.1 : 0.44;
        const fadeEnd = width < 720 ? 0.94 : 0.8;
        const radius = gap * 7;
        const time = elapsed / 1000;

        context.clearRect(0, 0, width, height);

        for (let y = gap / 2; y < height + gap; y += gap) {
          for (let x = gap / 2; x < width + gap; x += gap) {
            const fade = smoothstep(fadeStart, fadeEnd, x / width);
            if (fade <= 0.015) continue;

            const waveA = Math.sin(x * 0.018 + y * 0.014 + time * 1.05) * 0.5 + 0.5;
            const waveB = Math.sin(y * 0.033 - x * 0.008 - time * 0.78) * 0.5 + 0.5;
            let energy = 0;

            if (pointer.active) {
              const dx = (x - pointer.x) / radius;
              const dy = (y - pointer.y) / radius;
              energy = Math.exp(-(dx * dx + dy * dy) * 2.1);
            }

            const level = clamp(waveA * 0.56 + waveB * 0.44, 0, 1);
            const value = clamp(level * 0.72 + energy * 0.72, 0, 1);
            const dotRadius = (0.65 + 1.85 * value) * (0.7 + fade * 0.45);
            const alpha = (0.11 + 0.34 * value + energy * 0.24) * fade;
            const color = [
              mixChannel(palette.a[0], palette.b[0], level),
              mixChannel(palette.a[1], palette.b[1], level),
              mixChannel(palette.a[2], palette.b[2], level)
            ];

            context.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha.toFixed(3)})`;
            context.beginPath();
            context.arc(x, y, dotRadius, 0, Math.PI * 2);
            context.fill();
          }
        }
      };

      const frame = now => {
        rafId = 0;
        if (!fieldVisible || document.hidden || reduceMotion.matches) return;
        if (now - lastFrame >= 32) {
          lastFrame = now;
          drawField(now - startTime);
        }
        rafId = requestAnimationFrame(frame);
      };

      const startField = () => {
        if (rafId || !fieldVisible || document.hidden || reduceMotion.matches) return;
        lastFrame = 0;
        rafId = requestAnimationFrame(frame);
      };

      const stopField = () => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
      };

      resizeField();
      if (reduceMotion.matches) drawField(0);
      else startField();

      window.addEventListener('resize', () => {
        resizeField();
        if (reduceMotion.matches) drawField(0);
        else startField();
      }, { passive: true });

      window.addEventListener('yunmo-theme-change', () => {
        if (reduceMotion.matches) drawField(0);
        else startField();
      });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopField();
        else startField();
      });

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
          fieldVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (fieldVisible) startField();
          else stopField();
        }, { threshold: 0.04 });
        observer.observe(heroSection);
      }

      heroSection.addEventListener('pointermove', event => {
        const rect = heroSection.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        pointer.active = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
        pointer.x = x;
        pointer.y = y;
        if (reduceMotion.matches) drawField(0);
      }, { passive: true });

      heroSection.addEventListener('pointerleave', () => {
        pointer.active = false;
        if (reduceMotion.matches) drawField(0);
      });
    }
  }
})();
