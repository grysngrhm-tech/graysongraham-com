(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. Project showcase expansion
     ------------------------------------------------------------------ */
  var projectGrid = document.querySelector('.projects');
  var projectItems = Array.prototype.slice.call(document.querySelectorAll('.projects .project'));
  var expandedId = null;

  /* The expanded tile spans the full grid width. To avoid holes, it moves to
     the start of the row it was in; the remaining tiles keep their order. */
  function layoutProjectGrid() {
    if (!projectGrid) return;
    var cols = getComputedStyle(projectGrid).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
    var openIndex = -1;
    projectItems.forEach(function (item, i) {
      if (item.getAttribute('data-project-id') === expandedId) openIndex = i;
    });
    var rowStart = openIndex < 0 ? -1 : Math.floor(openIndex / cols) * cols;
    projectItems.forEach(function (item, i) {
      item.style.order = String(i === openIndex ? rowStart * 2 - 1 : i * 2);
    });
  }

  function applyExpandedState(nextId) {
    expandedId = nextId;
    projectItems.forEach(function (item) {
      var id = item.getAttribute('data-project-id');
      var isOpen = id === expandedId;
      item.classList.toggle('is-expanded', isOpen);

      var detail = item.querySelector('.project-detail');
      if (detail) detail.hidden = !isOpen;

      var btn = item.querySelector('[data-expand]');
      if (btn) {
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        var label = btn.querySelector('.expand-label');
        var glyph = btn.querySelector('.expand-glyph');
        if (label) label.textContent = isOpen ? 'Close' : 'Details';
        if (glyph) glyph.textContent = isOpen ? '×' : '+';
      }
    });
    layoutProjectGrid();
  }

  var layoutTimer;
  window.addEventListener('resize', function () {
    clearTimeout(layoutTimer);
    layoutTimer = setTimeout(layoutProjectGrid, 120);
  });

  function setExpandedProject(id, shouldScroll) {
    var nextId = expandedId === id ? null : id;
    var targetItem = nextId ? document.querySelector('.project[data-project-id="' + nextId + '"]') : null;

    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !prefersReduced) {
      var vt = document.startViewTransition(function () {
        applyExpandedState(nextId);
      });
      if (shouldScroll && targetItem) {
        vt.finished.then(function () {
          targetItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }).catch(function () {});
      }
    } else {
      applyExpandedState(nextId);
      if (shouldScroll && targetItem) {
        targetItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }

  projectItems.forEach(function (item) {
    var id = item.getAttribute('data-project-id');
    var btn = item.querySelector('[data-expand]');

    if (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        setExpandedProject(id, true);
      });
    }

    item.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) return;
      if (item.classList.contains('is-expanded')) return;
      setExpandedProject(id, true);
    });
  });

  /* Stage view tabs (How It Works / Live Site) on public project showcases */
  document.querySelectorAll('[data-stage-group]').forEach(function (stage) {
    var tabs = stage.querySelectorAll('[data-stage-tab]');
    var panels = stage.querySelectorAll('[data-stage-panel]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function (e) {
        e.stopPropagation();
        var target = tab.getAttribute('data-stage-tab');
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.getAttribute('data-stage-panel') !== target;
        });
      });
    });
  });

  /* ------------------------------------------------------------------
     2. Role filter (All / Real Estate / Boards / HOA & ARC)
     ------------------------------------------------------------------ */
  var roleBtns = document.querySelectorAll('[data-role-filter]');
  var roleItems = document.querySelectorAll('.timeline li[data-category]');
  var spanRows = document.querySelectorAll('.span-row[data-category]');
  var earlierSection = document.getElementById('earlier');

  function applyRoleFilter(filter) {
    roleBtns.forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-role-filter') === filter);
    });
    var visibleEarlier = 0;
    roleItems.forEach(function (li) {
      var match = filter === 'all' || li.getAttribute('data-category') === filter;
      li.classList.toggle('is-hidden', !match);
      if (match && li.closest('#earlier')) visibleEarlier++;
    });
    spanRows.forEach(function (row) {
      var match = filter === 'all' || row.getAttribute('data-category') === filter;
      row.classList.toggle('is-dimmed', !match);
    });
    if (earlierSection) {
      earlierSection.style.display = visibleEarlier === 0 ? 'none' : '';
    }
  }

  roleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyRoleFilter(btn.getAttribute('data-role-filter'));
    });
  });

  /* ------------------------------------------------------------------
     3. Tenure map: jump to a role
     ------------------------------------------------------------------ */
  function jumpToElement(id) {
    var target = document.getElementById(id);
    if (!target) return;
    if (target.classList.contains('is-hidden')) {
      applyRoleFilter('all');
    }
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.remove('is-flash');
    void target.offsetWidth;
    target.classList.add('is-flash');
    setTimeout(function () {
      target.classList.remove('is-flash');
    }, 1400);
  }

  spanRows.forEach(function (row) {
    row.addEventListener('click', function () {
      jumpToElement(row.getAttribute('data-jump'));
    });
  });

  /* ------------------------------------------------------------------
     4. Section links: highlight the current section
     ------------------------------------------------------------------ */
  var navLinks = document.querySelectorAll('.rail-nav a[data-nav]');
  var sections = ['projects', 'timeline', 'earlier']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    var setCurrentNav = function (id) {
      navLinks.forEach(function (link) {
        link.classList.toggle('is-current', link.getAttribute('data-nav') === id);
      });
    };
    setCurrentNav('projects');

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setCurrentNav(entry.target.id);
        }
      });
    }, { rootMargin: '-18% 0px -65% 0px', threshold: 0 });

    sections.forEach(function (sec) { observer.observe(sec); });
  }

  /* ------------------------------------------------------------------
     5. Search (button, Cmd+K / Ctrl+K, or /)
     ------------------------------------------------------------------ */
  var paletteBackdrop = document.getElementById('palette');
  var paletteInput = document.getElementById('palette-input');
  var paletteList = document.getElementById('palette-list');
  var activeIndex = 0;
  var filteredCommands = [];
  var lastFocused = null;

  function buildCommands() {
    var cmds = [];

    projectItems.forEach(function (item) {
      var id = item.getAttribute('data-project-id');
      var titleEl = item.querySelector('.what');
      var kickerEl = item.querySelector('.project-kicker');
      var summaryEl = item.querySelector('.project-summary');
      if (!titleEl || !id) return;
      cmds.push({
        title: titleEl.textContent.trim(),
        sub: kickerEl ? kickerEl.textContent.trim() : '',
        kind: 'Project',
        haystack: summaryEl ? summaryEl.textContent : '',
        action: function () {
          if (expandedId !== id) setExpandedProject(id, true);
          else item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    document.querySelectorAll('.timeline li[id]').forEach(function (li) {
      var titleEl = li.querySelector('.what');
      var whenEl = li.querySelector('.when');
      var tagEl = li.querySelector('.title-tag');
      var roleEl = li.querySelector('.role');
      if (!titleEl) return;
      cmds.push({
        title: titleEl.textContent.trim(),
        sub: [tagEl ? tagEl.textContent.trim() : '', whenEl ? whenEl.textContent.trim() : ''].filter(Boolean).join(' · '),
        kind: 'Role',
        haystack: roleEl ? roleEl.textContent : '',
        action: function () { jumpToElement(li.id); }
      });
    });

    return cmds;
  }

  var allCommands = buildCommands();

  function renderPalette(query) {
    var q = (query || '').trim().toLowerCase();
    /* Title matches first, then the subtitle, then body text. */
    function rank(c) {
      if (!q) return 0;
      if (c.title.toLowerCase().indexOf(q) !== -1) return 1;
      if (c.sub.toLowerCase().indexOf(q) !== -1) return 2;
      if (c.haystack.toLowerCase().indexOf(q) !== -1) return 3;
      return 0;
    }
    filteredCommands = allCommands
      .map(function (c, i) { return { c: c, r: rank(c), i: i }; })
      .filter(function (x) { return !q || x.r > 0; })
      .sort(function (a, b) { return a.r - b.r || a.i - b.i; })
      .map(function (x) { return x.c; });
    activeIndex = 0;

    paletteList.innerHTML = '';
    if (!filteredCommands.length) {
      var empty = document.createElement('li');
      empty.className = 'palette-empty';
      empty.textContent = 'No matching projects or roles.';
      paletteList.appendChild(empty);
      return;
    }

    filteredCommands.forEach(function (cmd, idx) {
      var li = document.createElement('li');
      li.className = 'palette-item' + (idx === 0 ? ' is-selected' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');

      var main = document.createElement('div');
      main.className = 'palette-item-main';
      var t = document.createElement('span');
      t.className = 'palette-item-title';
      t.textContent = cmd.title;
      var s = document.createElement('span');
      s.className = 'palette-item-sub';
      s.textContent = cmd.sub;
      main.appendChild(t);
      main.appendChild(s);

      var k = document.createElement('span');
      k.className = 'palette-item-kind';
      k.textContent = cmd.kind;

      li.appendChild(main);
      li.appendChild(k);

      li.addEventListener('mouseenter', function () { setSelected(idx); });
      li.addEventListener('click', function () { executeCommand(idx); });

      paletteList.appendChild(li);
    });
  }

  function setSelected(idx) {
    if (!filteredCommands.length) return;
    activeIndex = (idx + filteredCommands.length) % filteredCommands.length;
    var items = paletteList.querySelectorAll('.palette-item');
    items.forEach(function (el, i) {
      var selected = i === activeIndex;
      el.classList.toggle('is-selected', selected);
      el.setAttribute('aria-selected', selected ? 'true' : 'false');
      if (selected) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function executeCommand(idx) {
    var cmd = filteredCommands[idx];
    if (!cmd) return;
    closePalette();
    cmd.action();
  }

  function openPalette() {
    if (!paletteBackdrop) return;
    lastFocused = document.activeElement;
    paletteBackdrop.hidden = false;
    paletteInput.value = '';
    renderPalette('');
    paletteInput.focus();
  }

  function closePalette() {
    if (!paletteBackdrop || paletteBackdrop.hidden) return;
    paletteBackdrop.hidden = true;
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  document.querySelectorAll('[data-open-palette]').forEach(function (btn) {
    btn.addEventListener('click', openPalette);
  });

  if (paletteBackdrop) {
    paletteBackdrop.addEventListener('click', function (e) {
      if (e.target === paletteBackdrop) closePalette();
    });
  }

  if (paletteInput) {
    paletteInput.addEventListener('input', function () {
      renderPalette(paletteInput.value);
    });
    paletteInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected(activeIndex - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCommand(activeIndex);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    var tag = document.activeElement && document.activeElement.tagName;
    var inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (paletteBackdrop.hidden) openPalette();
      else closePalette();
    } else if (!inField && e.key === '/' && paletteBackdrop.hidden) {
      e.preventDefault();
      openPalette();
    } else if (e.key === 'Escape') {
      if (!paletteBackdrop.hidden) {
        e.preventDefault();
        closePalette();
      } else if (expandedId) {
        e.preventDefault();
        setExpandedProject(expandedId, false);
      }
    }
  });
})();
