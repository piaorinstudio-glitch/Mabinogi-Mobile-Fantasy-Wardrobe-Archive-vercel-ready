(() => {
  'use strict';
  const button = document.getElementById('petOverviewBtn');
  const dialog = document.getElementById('petOverview');
  const search = document.getElementById('petOverviewSearch');
  const tbody = document.getElementById('petOverviewRows');
  const count = document.getElementById('petOverviewCount');
  const tags = document.getElementById('petOverviewTags');
  const epicToggle = document.getElementById('petOverviewEpic');
  const legendToggle = document.getElementById('petOverviewLegend');
  const table = dialog?.querySelector('.pet-overview-table');
  const M = window.MABI;
  if (!button || !dialog || !M || !epicToggle || !legendToggle || !table || !tags) return;
  const create = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const rows = () => {
    const seen = new Set();
    return M.DATA.filter(item => item.type === 'pet').flatMap(item =>
      (item.variants || []).filter(v => v && typeof v === 'object' && v.ko && v.rarity).map(v => {
        const family = M.PET_SKILL_FAMILIES[M.PET_FAMILY_BY_KO[v.ko]] || {};
        const tw = M.PET_TW_LEVEL_ONE?.[v.ko];
        const kr = M.PET_KR_LEVEL_ONE?.[v.ko];
        const nativeEpic = v.rarity === '史詩';
        const stats = M.PET_STATS[v.ko] || [];
        return { v, stats, tw, kr, nativeEpic,
          epicName: nativeEpic ? family.epic : family.base,
          epicEffect: nativeEpic ? (tw?.epicEffect ?? family.epicEffect) : (tw?.baseEffect ?? family.baseEffect),
          legendName: nativeEpic ? family.legendEpic : family.epic,
          legendEffect: nativeEpic ? family.legendEpicEffect : family.epicEffect
        };
      })
    ).filter(r => {
      const key = r.v.ko + '\u0000' + r.v.rarity;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
  };
  function skillCell(name, effect, grade) {
    const td = create('td');
    td.append(create('span', grade, 'pet-overview-grade'));
    const label = petSkillNameText(name);
    if (label !== '詳細數值缺失') td.append(create('strong', label, 'pet-overview-skill'));
    const description = create('div', '', 'pet-overview-effect');
    renderPetSkillEffect(description, effect);
    td.append(description);
    return td;
  }
  // Split whitespace-delimited input into independent AND filters; keep the current
  // unfinished term live, without interfering with Chinese input-method composition.
  let terms = [];
  let composing = false;
  const normalize = value => String(value || '').normalize('NFKC').toLocaleLowerCase().replace(/爆擊/g,'暴擊');
  const tokenize = value => String(value || '').trim().split(/\s+/u).filter(Boolean);
  function renderTags() {
    tags.replaceChildren(...terms.map((term,index) => {
      const chip = create('span','','pet-overview-search-tag');
      chip.append(create('span',term));
      const remove = create('button','×','pet-overview-tag-remove');
      remove.type = 'button';
      remove.setAttribute('aria-label','移除搜尋條件：'+term);
      remove.addEventListener('click',() => {
        terms.splice(index,1); renderTags(); render(); search.focus();
      });
      chip.append(remove);
      return chip;
    }));
  }
  function addTerms(values) {
    for (const term of values) {
      if (!terms.some(existing => normalize(existing) === normalize(term))) terms.push(term);
    }
    renderTags();
  }
  function commitInput() {
    addTerms(tokenize(search.value));
    search.value = '';
    render();
  }
  function inputChanged() {
    if (composing) return;
    const value = search.value;
    if (/\s/u.test(value)) {
      const pieces = value.split(/\s+/u);
      const pending = pieces.pop() || '';
      addTerms(pieces.filter(Boolean));
      search.value = pending;
    }
    render();
  }
  function render() {
    const showEpic = epicToggle.checked;
    const showLegend = legendToggle.checked;
    document.getElementById('petOverviewEpicHead').hidden = !showEpic;
    document.getElementById('petOverviewLegendHead').hidden = !showLegend;
    table.dataset.skillColumns = String(Number(showEpic) + Number(showLegend));
    const all = rows();
    const queries = [...terms,...tokenize(search.value)].map(normalize);
    const statNames = new Set(Object.keys(PET_STAT_META).map(normalize));
    const filtered = all.filter(r => {
      const haystack = normalize([M.displayName(r.v.zh),r.v.zh,r.v.ko,r.v.rarity,...r.stats,r.epicName,r.epicEffect,r.legendName,r.legendEffect].join(' '));
      const fixed = r.stats.map(normalize);
      return queries.every(q => statNames.has(q) ? fixed.includes(q) : haystack.includes(q));
    });
    count.textContent = filtered.length + ' / ' + all.length + ' 隻寵物';
    const frag = document.createDocumentFragment();
    for (const r of filtered) {
      const tr = create('tr');
      const name = create('th', M.displayName(r.v.zh) || r.v.ko, 'pet-overview-name');
      name.scope = 'row';
      name.append(create('small', r.v.ko, 'pet-overview-ko'),create('span',r.v.rarity,'rarity-badge '+rarityKey(r.v.rarity)));
      const fixed = create('td','','pet-overview-fixed');
      const pills = create('div','','pet-stat-pills pet-overview-pills');
      if (!r.stats.length) pills.append(create('span','詳細數值缺失','pet-missing-detail'));
      for (const stat of r.stats) {
        const val = r.tw?.stats?.[stat] ?? r.kr?.stats?.[stat];
        // Share the original detail panel's exact in-game stat palette and pill design.
        const pill = createPetStatPill(stat);
        if (Number.isFinite(val)) pill.textContent += ' +' + val;
        pills.append(pill);
      }
      fixed.append(pills);
      if (r.tw || r.kr) fixed.append(create('small',r.tw ? '台服 Lv.1 已核對' : '韓服 Lv.1 面板','pet-overview-ko'));
      tr.append(name,fixed);
      if (showEpic) tr.append(skillCell(r.epicName,r.epicEffect,r.nativeEpic?'原生史詩 S':'升階史詩'));
      if (showLegend) tr.append(skillCell(r.legendName,r.legendEffect,r.nativeEpic?'傳說 SS':'傳說 S'));
      frag.append(tr);
    }
    if (!filtered.length) {
      const tr = create('tr'), td = create('td','沒有符合的寵物。');
      td.colSpan=2 + Number(showEpic) + Number(showLegend); tr.append(td); frag.append(tr);
    }
    tbody.replaceChildren(frag);
  }
  let previousOverflow = '';
  button.addEventListener('click', () => {
    terms = []; composing = false; search.value = ''; renderTags(); render(); previousOverflow = document.body.style.overflow;
    dialog.showModal(); document.body.style.overflow = 'hidden'; search.focus();
  });
  search.addEventListener('input',inputChanged);
  search.addEventListener('compositionstart',()=>{composing = true;});
  search.addEventListener('compositionend',()=>{composing = false; inputChanged();});
  search.addEventListener('keydown',event=>{
    if (event.isComposing || composing || event.keyCode === 229) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      commitInput();
    } else if (event.key === 'Backspace' && !search.value && terms.length) {
      terms.pop(); renderTags(); render();
    }
  });
  epicToggle.addEventListener('change',render);
  legendToggle.addEventListener('change',render);
  document.getElementById('petOverviewClose').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
  dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;button.focus();});
})();
