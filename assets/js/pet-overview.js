(() => {
  'use strict';
  const button = document.getElementById('petOverviewBtn');
  const dialog = document.getElementById('petOverview');
  const search = document.getElementById('petOverviewSearch');
  const tbody = document.getElementById('petOverviewRows');
  const count = document.getElementById('petOverviewCount');
  const epicToggle = document.getElementById('petOverviewEpic');
  const legendToggle = document.getElementById('petOverviewLegend');
  const table = dialog?.querySelector('.pet-overview-table');
  const M = window.MABI;
  if (!button || !dialog || !M || !epicToggle || !legendToggle || !table) return;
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
  function render() {
    const showEpic = epicToggle.checked;
    const showLegend = legendToggle.checked;
    document.getElementById('petOverviewEpicHead').hidden = !showEpic;
    document.getElementById('petOverviewLegendHead').hidden = !showLegend;
    table.dataset.skillColumns = String(Number(showEpic) + Number(showLegend));
    const all = rows();
    const q = search.value.trim().toLocaleLowerCase();
    const filtered = all.filter(r => [r.v.zh,r.v.ko,r.v.rarity,...r.stats,r.epicName,r.epicEffect,r.legendName,r.legendEffect].join(' ').toLocaleLowerCase().includes(q));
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
    search.value = ''; render(); previousOverflow = document.body.style.overflow;
    dialog.showModal(); document.body.style.overflow = 'hidden'; search.focus();
  });
  search.addEventListener('input',render);
  epicToggle.addEventListener('change',render);
  legendToggle.addEventListener('change',render);
  document.getElementById('petOverviewClose').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
  dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;button.focus();});
})();
