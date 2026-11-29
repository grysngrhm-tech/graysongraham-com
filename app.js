(function () {
  'use strict';

  var docEl = document.documentElement;
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2200);
  }

  /* ------------------------------------------------------------------
     1. Paper / Blueprint theme toggle
     ------------------------------------------------------------------ */
  function syncThemeUI() {
    var theme = docEl.getAttribute('data-theme') || 'paper';
    var nextLabel = theme === 'blueprint' ? 'Paper' : 'Blueprint';
    document.querySelectorAll('.theme-label').forEach(function (el) {
      el.textContent = nextLabel;
    });
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'blueprint' ? '#0C172B' : '#162A52');
    }
  }

  function toggleTheme() {
    var current = docEl.getAttribute('data-theme') || 'paper';
    var next = current === 'blueprint' ? 'paper' : 'blueprint';
    docEl.setAttribute('data-theme', next);
    try {
      localStorage.setItem('gg-theme', next);
    } catch (e) {}
    syncThemeUI();
    showToast('Theme: ' + (next === 'blueprint' ? 'Blueprint' : 'Paper'));
  }

  document.querySelectorAll('[data-toggle-theme]').forEach(function (btn) {
    btn.addEventListener('click', toggleTheme);
  });
  syncThemeUI();

  /* ------------------------------------------------------------------
     2. Copy NMLS ID chip
     ------------------------------------------------------------------ */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () {
          showToast('Copied NMLS ID ' + val);
        });
      } else {
        showToast('NMLS ID: ' + val);
      }
    });
  });

  /* ------------------------------------------------------------------
     3. Interactive 4-Tile Project Showcase Expansion
     ------------------------------------------------------------------ */
  var projectItems = Array.prototype.slice.call(document.querySelectorAll('.projects .project'));
  var expandedId = null;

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
        if (label) label.textContent = isOpen ? 'Close' : 'Inspect';
        if (glyph) glyph.textContent = isOpen ? '×' : '⤢';
      }
    });
  }

  function setExpandedProject(id, shouldScroll) {
    var nextId = expandedId === id ? null : id;
    var targetItem = nextId ? document.querySelector('.project[data-project-id="' + nextId + '"]') : null;

    if (targetItem && targetItem.classList.contains('is-hidden')) {
      applyProjectFilter('all');
    }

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
     4. Project filter pills (All / Public / Private)
     ------------------------------------------------------------------ */
  var projectBtns = document.querySelectorAll('[data-project-filter]');

  function applyProjectFilter(filter) {
    projectBtns.forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-project-filter') === filter);
    });
    projectItems.forEach(function (item) {
      var match = filter === 'all' || item.getAttribute('data-access') === filter;
      item.classList.toggle('is-hidden', !match);
      if (!match && item.getAttribute('data-project-id') === expandedId) {
        applyExpandedState(null);
      }
    });
  }

  projectBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyProjectFilter(btn.getAttribute('data-project-filter'));
    });
  });

  /* ------------------------------------------------------------------
     5. Timeline category filter pills (All / Real Estate / Boards / HOA & ARC)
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
     6. Interactive Tenure Map jump + highlight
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
     7. Scroll-spy navigation in left rail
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
     8. Command Palette (Cmd+K / Ctrl+K / /)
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
      if (!titleEl || !id) return;
      cmds.push({
        title: 'Inspect ' + titleEl.textContent.trim(),
        sub: (kickerEl ? kickerEl.textContent.trim() + ' · ' : '') + 'Expand showcase preview & architecture',
        kind: 'Showcase',
        action: function () {
          if (expandedId !== id) setExpandedProject(id, true);
          else item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    cmds.push(
      {
        title: 'TD3 — Sign in',
        sub: 'td3.tennantdevelopments.com · Construction lending platform',
        kind: 'Login',
        action: function () { window.open('https://td3.tennantdevelopments.com', '_blank', 'noopener'); }
      },
      {
        title: 'TD3 — Public Documentation',
        sub: 'github.com/grysngrhm-tech/TD3-docs',
        kind: 'Docs',
        action: function () { window.open('https://github.com/grysngrhm-tech/TD3-docs', '_blank', 'noopener'); }
      },
      {
        title: '3D Plan Set — Sign in',
        sub: 'plans.tennantdevelopments.com · 3D construction plan viewer',
        kind: 'Login',
        action: function () { window.open('https://plans.tennantdevelopments.com', '_blank', 'noopener'); }
      },
      {
        title: 'NTAI — Plugins & Documentation',
        sub: 'github.com/grysngrhm-tech/NTAI-Plugins · NTA curriculum assistant',
        kind: 'Docs',
        action: function () { window.open('https://github.com/grysngrhm-tech/NTAI-Plugins', '_blank', 'noopener'); }
      },
      {
        title: 'FireApproved — Open Site',
        sub: 'fireapproved.com · Wildfire home-hardening evidence directory',
        kind: 'Public',
        action: function () { window.open('https://fireapproved.com', '_blank', 'noopener'); }
      },
      {
        title: 'FireApproved — Open Data Mirrors',
        sub: 'github.com/grysngrhm-tech/fireapproved-data',
        kind: 'Data',
        action: function () { window.open('https://github.com/grysngrhm-tech/fireapproved-data', '_blank', 'noopener'); }
      },
      {
        title: 'The Bend Emblem — Open Site',
        sub: 'bendemblem.com · Historic civic emblem & open vector kit',
        kind: 'Public',
        action: function () { window.open('https://bendemblem.com', '_blank', 'noopener'); }
      },
      {
        title: 'Family Tree — Sign in',
        sub: 'family.graysongraham.com · Encrypted genealogy wheel',
        kind: 'Login',
        action: function () { window.open('https://family.graysongraham.com', '_blank', 'noopener'); }
      }
    );

    document.querySelectorAll('.timeline li[id]').forEach(function (li) {
      var titleEl = li.querySelector('.what');
      var whenEl = li.querySelector('.when');
      var tagEl = li.querySelector('.title-tag');
      if (!titleEl) return;
      cmds.push({
        title: titleEl.textContent.trim(),
        sub: [whenEl ? whenEl.textContent.trim() : '', tagEl ? tagEl.textContent.trim() : ''].filter(Boolean).join(' · '),
        kind: 'Role',
        action: function () { jumpToElement(li.id); }
      });
    });

    cmds.push(
      {
        title: 'Switch Theme (Paper / Blueprint)',
        sub: 'Toggle architectural light paper and dark blueprint modes',
        kind: 'Action',
        action: toggleTheme
      },
      {
        title: 'Copy NMLS ID (2273623)',
        sub: 'Copy mortgage loan originator license number to clipboard',
        kind: 'Action',
        action: function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText('2273623').then(function () {
              showToast('Copied NMLS ID 2273623');
            });
          } else {
            showToast('NMLS ID: 2273623');
          }
        }
      },
      {
        title: 'Copy Page URL (graysongraham.com)',
        sub: 'Copy canonical site URL to clipboard',
        kind: 'Action',
        action: function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText('https://graysongraham.com/').then(function () {
              showToast('Copied graysongraham.com');
            });
          }
        }
      }
    );

    return cmds;
  }

  var allCommands = buildCommands();

  function renderPalette(query) {
    var q = (query || '').trim().toLowerCase();
    filteredCommands = allCommands.filter(function (c) {
      if (!q) return true;
      return (c.title + ' ' + c.sub + ' ' + c.kind).toLowerCase().indexOf(q) !== -1;
    });
    activeIndex = 0;

    paletteList.innerHTML = '';
    if (!filteredCommands.length) {
      var empty = document.createElement('li');
      empty.className = 'palette-empty';
      empty.textContent = 'No matching projects, roles, or actions.';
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
