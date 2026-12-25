/* ============================================================
   拾光笔记 · 个人博客脚本
   功能：深浅色主题 / 移动端导航 / 导航阴影 / 滚动显现
        / 文章筛选与搜索 / 回到顶部 / 页脚年份
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  /* ---------- 1. 深浅色主题 ---------- */
  var THEME_KEY = 'shiguang-blog-theme';
  var themeBtn = doc.getElementById('themeToggle');

  function applyTheme(theme) {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
  }

  var savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (e) {
    savedTheme = null;
  }

  if (!savedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    savedTheme = 'dark';
  }
  applyTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        /* 存储不可用时仅当前会话生效 */
      }
    });
  }

  /* ---------- 2. 移动端导航 ---------- */
  var nav = doc.querySelector('.nav');
  var navToggle = doc.querySelector('.nav-toggle');

  if (nav && navToggle) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    });

    doc.querySelectorAll('.nav-links a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    doc.addEventListener('click', function (e) {
      if (!nav.contains(e.target)) {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 3. 导航滚动阴影 ---------- */
  function updateNavShadow() {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  updateNavShadow();
  window.addEventListener('scroll', updateNavShadow, { passive: true });

  /* ---------- 4. 滚动显现 ---------- */
  var reveals = doc.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && reveals.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 5. 文章筛选与搜索（文章列表页） ---------- */
  var postList = doc.getElementById('postList');

  if (postList) {
    var cards = Array.prototype.slice.call(postList.querySelectorAll('[data-post]'));
    var filterBtns = doc.querySelectorAll('.filter-btn');
    var searchInput = doc.getElementById('postSearch');
    var emptyState = doc.getElementById('emptyState');
    var countEl = doc.getElementById('postCount');

    var state = { tag: 'all', keyword: '' };

    function normalize(text) {
      return (text || '').toLowerCase().trim();
    }

    function render() {
      var visible = 0;

      cards.forEach(function (card) {
        var tags = normalize(card.getAttribute('data-tags'));
        var text = normalize(card.textContent);
        var matchTag = state.tag === 'all' || tags.indexOf(state.tag) !== -1;
        var matchKeyword = !state.keyword || text.indexOf(state.keyword) !== -1;
        var show = matchTag && matchKeyword;

        card.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });

      if (emptyState) emptyState.classList.toggle('is-show', visible === 0);
      if (countEl) countEl.textContent = '共 ' + visible + ' 篇文章';
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        state.tag = btn.getAttribute('data-filter') || 'all';
        render();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.keyword = normalize(searchInput.value);
        render();
      });
    }

    render();
  }

  /* ---------- 6. 回到顶部 ---------- */
  var backTop = doc.getElementById('backTop');

  if (backTop) {
    function updateBackTop() {
      backTop.classList.toggle('is-show', window.scrollY > 480);
    }
    updateBackTop();
    window.addEventListener('scroll', updateBackTop, { passive: true });

    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 7. 页脚年份 ---------- */
  doc.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- 8. 代码块一键复制（正文页） ---------- */
  doc.querySelectorAll('.prose pre').forEach(function (pre) {
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-code';
    btn.textContent = '复制';
    btn.style.cssText = 'position:absolute;top:10px;right:10px;padding:3px 10px;font-size:12px;color:#cbd5e1;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:999px;cursor:pointer;';

    btn.addEventListener('click', function () {
      var code = pre.querySelector('code');
      var text = code ? code.textContent : pre.textContent;
      var done = function () {
        btn.textContent = '已复制';
        setTimeout(function () { btn.textContent = '复制'; }, 1600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { btn.textContent = '复制失败'; });
      } else {
        var ta = doc.createElement('textarea');
        ta.value = text;
        doc.body.appendChild(ta);
        ta.select();
        try { doc.execCommand('copy'); done(); } catch (e) { btn.textContent = '复制失败'; }
        doc.body.removeChild(ta);
      }
    });

    pre.style.position = 'relative';
    pre.appendChild(btn);
  });
})();
