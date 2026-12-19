/* Navegação e pesquisa local. Sem serviços de pesquisa externos. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  if (menuButton && nav) {
    const setMenu = open => {
      nav.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
    };
    menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false); menuButton.focus();
      }
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  }

  const search = document.querySelector('.site-search');
  if (search) {
    const form = search.querySelector('form');
    const input = search.querySelector('input');
    const panel = search.querySelector('.search-panel');
    const status = search.querySelector('.search-status');
    const list = search.querySelector('.search-list');
    const base = search.dataset.root || './';
    const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g,' ').trim();
    const searchItems = Array.isArray(window.MP_SEARCH) ? window.MP_SEARCH : [];
    const ranked = (query) => {
      const phrase = normalize(query);
      const tokens = phrase.split(' ').filter(Boolean);
      return searchItems.map(item => {
        const name = normalize(item.title), category = normalize(item.category), keys = normalize(item.keywords);
        const all = name + ' ' + category + ' ' + keys;
        if (!tokens.every(token => all.includes(token))) return {item, score: -1};
        let score = name === phrase ? 100 : name.startsWith(phrase) ? 55 : name.includes(phrase) ? 35 : 0;
        for (const token of tokens) score += name.includes(token) ? 9 : category.includes(token) ? 4 : 1;
        return {item, score};
      }).filter(entry => entry.score >= 0).sort((a,b) => b.score - a.score || a.item.title.localeCompare(b.item.title, 'pt')).map(entry => entry.item);
    };
    const close = () => { panel.hidden = true; input.setAttribute('aria-expanded','false'); };
    const render = () => {
      const query = normalize(input.value);
      list.replaceChildren();
      if (query.length < 2) { close(); return; }
      const result = ranked(query); const shown = result.slice(0, 15);
      status.textContent = result.length ? result.length + (result.length === 1 ? ' resultado' : ' resultados') + (shown.length < result.length ? ' · refine a pesquisa para ver mais' : '') : 'Não foram encontrados guias. Experimente outro termo, por exemplo IUC, multa ou inspeção.';
      for (const item of shown) {
        const li = document.createElement('li'), a = document.createElement('a'), small = document.createElement('small');
        a.href = base + item.path; a.textContent = item.title; small.textContent = item.category;
        a.append(small); li.append(a); list.append(li);
      }
      panel.hidden = false; input.setAttribute('aria-expanded','true');
    };
    input.addEventListener('input', render);
    input.addEventListener('focus', () => { if (input.value.trim().length >= 2) render(); });
    form.addEventListener('submit', e => { e.preventDefault(); render(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' && !panel.hidden) {
        const first = list.querySelector('a');
        if (first) { e.preventDefault(); first.focus(); }
      }
    });
    panel.addEventListener('keydown', e => {
      const links = Array.from(list.querySelectorAll('a'));
      const i = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && i >= 0 && i < links.length-1) { e.preventDefault(); links[i+1].focus(); }
      if (e.key === 'ArrowUp' && i >= 0) { e.preventDefault(); if (i===0) input.focus(); else links[i-1].focus(); }
    });
    search.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); input.focus(); } });
    document.addEventListener('click', e => { if (!search.contains(e.target)) close(); });
    search.addEventListener('focusout', e => { if (e.relatedTarget && !search.contains(e.relatedTarget)) close(); });
  }

})();
