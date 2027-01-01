(() => {
  'use strict';
  const button = document.getElementById('petOverviewBtn');
  const dialog = document.getElementById('petOverview');
  const search = document.getElementById('petOverviewSearch');
  const tbody = document.getElementById('petOverviewRows');
  const count = document.getElementById('petOverviewCount');
  const tags = document.getElementById('petOverviewTags');
  const grades = ['基礎','S','SS'];
  const skillToggle = document.getElementById('petOverviewShowSkills');
  const rarityFilter = document.getElementById('petOverviewRarityFilter');
  const raritySummary = document.getElementById('petOverviewRaritySummary');
  const rarityInputs = ['Epic','Elite','Rare','Advanced'].map(key=>document.getElementById('petOverviewRarity'+key));
  const table = dialog?.querySelector('.pet-overview-table');
  const M = window.MABI;
  const compareBar = document.getElementById('petOverviewCompareBar');
  const comparePicks = document.getElementById('petOverviewComparePicks');
  const compareButton = document.getElementById('petOverviewCompareBtn');
  const compareClear = document.getElementById('petOverviewCompareClear');
  const comparePanel = document.getElementById('petOverviewComparison');
  const controls = document.getElementById('petOverviewControls');
  const scroll = dialog?.querySelector('.pet-overview-scroll');
  const comparison = new Map();
  let comparing = false, listScroll = 0;
  const maxCompare = 4;
  // Preserve family labels for searching without grouping the visible list.
  const familyLabels = {
    cat:'貓咪',retriever:'獵犬',bear:'小熊',fox:'小狐狸',pomeranian:'博美犬',rabbit:'兔子',
    raccoon:'浣熊',wolf:'小狼',owl:'小貓頭鷹',shih:'西施犬',hamster:'倉鼠',panda:'小熊貓',
    norway:'挪威森林貓',pig:'小豬',gecko:'守宮',sheepdog:'英國牧羊犬',marten:'貂',otter:'水獺',
    'unverified-20261217-pet-25':'企鵝'
  };
  const familyName = r => familyLabels[r.key] || M.displayName(r.v.zh) || r.v.ko;
  const variantName = r => M.displayName(r.v.zh) || r.v.ko;
  function coloredName(r) {
    const name = create('span',variantName(r),'pet-overview-rarity-name '+ 'pet-overview-'+rarityKey(r.v.rarity));
    name.title='原生稀有度：'+r.v.rarity;
    return name;
  }
  const rowId = r => r.v.ko + '\u0000' + r.v.rarity;
  if (!button || !dialog || !M || !skillToggle || !table || !tags) return;
  const create = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const rows = () => {
    const seen = new Set();
    const dates = new Map();
    const variants = M.DATA.filter(item => item.type === 'pet').flatMap(item =>
      (item.variants || []).filter(v => v && typeof v === 'object' && v.ko && v.rarity).map(v => {
        dates.set(v, String(item.date || '')); return v;
      })
    ).filter(v => {
      const key = v.ko + '\u0000' + v.rarity;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
    // Compare the stages actually available in this family. An individual pet
    // still has only its original two obtainable stages (see the grade note).
    const availability = new Map();
    for (const v of variants) {
      const key = M.PET_FAMILY_BY_KO[v.ko] || v.ko;
      if (!availability.has(key)) availability.set(key, new Set());
      const set = availability.get(key);
      set.add('S'); set.add(v.rarity === '史詩' ? 'SS' : '基礎');
    }
    return variants.map(v => {
      const key = M.PET_FAMILY_BY_KO[v.ko] || v.ko;
      const family = M.PET_SKILL_FAMILIES[key] || {};
      const tw = M.PET_TW_LEVEL_ONE?.[v.ko];
      const stats = M.PET_STATS[v.ko] || [];
      const skills = [
        {grade:'基礎',name:family.base,effect:tw?.baseEffect ?? family.baseEffect},
        {grade:'S',name:family.epic,effect:tw?.epicEffect ?? family.epicEffect},
        {grade:'SS',name:family.legendEpic,effect:family.legendEpicEffect}
      ].filter(s => availability.get(key).has(s.grade));
      return {v,stats,skills,key,date:dates.get(v) || ''};
    });
  };
  // Presentation-only normalization of equivalent wording. Conditions, units,
  // source qualifiers and unknown values remain intact. Unmatched effects
  // stay separate; never infer a number or blend fixed points with percentages.
  function compactEffect(value) {
    return petSkillEffectText(value)
      .replace(/^\[主動(?:／打擊|\/打擊)?\]\s*/,'')
      .replace(/寵物主人/g,'主人')
      .replace(/施放時，/g,'')
      .replace(/於 (\d+(?:\.\d+)?) 秒期間，/g,'$1 秒內')
      .replace(/\n(?!詳細數值缺失)/g,' ')
      .replace(/主人強擊傷害提升 (\d+(?:\.\d+)?)%，持續 (\d+) 秒/g,'$2 秒內主人的強擊傷害增加 $1%')
      .replace(/(?:施放後 )?(\d+) 秒內，?主人的強擊傷害增加/g,'$1 秒內主人的強擊傷害增加')
      .replace(/(\d+) 秒內提高主人的連段傷害 (\d+(?:\.\d+)?)%/g,'$1 秒內主人的連段傷害增加 $2%')
      .replace(/(\d+) 秒內將主人的技能使用速度、攻擊速度、施法及蓄力速度增加 (\d+(?:\.\d+)?)%/g,'$1 秒內提高主人的技能使用速度、攻擊速度、施法及蓄力速度 $2%')
      .replace(/(\d+) 秒內使主人鎖定的敵人 1 名移動速度降低 (\d+(?:\.\d+)?)%/g,'$1 秒內降低主人鎖定的一名敵人移動速度 $2%')
      .replace(/(\d+) 秒內使主人鎖定的 1 名敵人的移動速度減少 (\d+(?:\.\d+)?)%/g,'$1 秒內降低主人鎖定的一名敵人移動速度 $2%')
      .replace(/主人被破防時可施放。 ?(\d+) 秒內(?:寵物自身的|同行寵物的)攻擊力增加 (\d+(?:\.\d+)?)%/g,'主人被破防時可施放，使同行寵物自身攻擊力提升 $2%，持續 $1 秒')
      // Same locked-target break condition: differing word order is not a new mechanic.
      .replace(/主人鎖定的敵人處於破防狀態時可施放。 ?(\d+(?:\.\d+)?) 秒內主人的無防備傷害增加 (\d+(?:\.\d+)?)%/g,'主人鎖定的敵人處於破防狀態時可施放，提高主人無防備傷害 $2%，持續 $1 秒')
      .replace(/冷卻時間：/g,'冷卻：')
      .replace(/([0-9]) 秒/g,'$1秒');
  }
  // An internal missing-number token allows known fields to align with unknown
  // fields without treating unknowns as zero or changing any source data.
  const missingNumber = '\uE000';
  function alignMissing(text) {
    let m;
    const P = missingNumber;
    const result = (text,note='') => ({text,note});
    // Raccoon: same fixed damage reduction and trigger; SS duration unknown.
    if ((m=text.match(/^主人被破防時可施放。 ?(\d+(?:\.\d+)?)秒內主人的傷害減少增加 (\d+(?:\.\d+)?)。（冷卻：(\d+)秒）$/)))
      return result('主人被破防時可施放，主人傷害減少增加 '+m[2]+'，持續 '+m[1]+'秒。（冷卻：'+m[3]+'秒）');
    if ((m=text.match(/^主人被破防時可施放，增加主人的傷害減少 (\d+(?:\.\d+)?)。（冷卻：(\d+)秒；持續時間尚缺）\n詳細數值缺失$/)))
      return result('主人被破防時可施放，主人傷害減少增加 '+m[1]+'，持續 '+P+'秒。（冷卻：'+m[2]+'秒）');
    // Norwegian forest cat: known threshold, duration and cooldown. Do not
    // assume the higher grades repeat the base healing interval or ratio.
    if ((m=text.match(/^主人的生命值在 (\d+(?:\.\d+)?)% 以下時可施放。施放後 (\d+)秒內，每 (\d+)秒恢復主人最大生命值的 (\d+(?:\.\d+)?)%。（冷卻：(\d+)秒）$/)))
      return result('主人生命值不高於 '+m[1]+'% 時可施放，持續 '+m[2]+'秒恢復主人生命值。恢復間隔：'+m[3]+'秒，恢復比例：最大生命值的 '+m[4]+'%。（冷卻：'+m[5]+'秒）');
    if ((m=text.match(/^主人生命值不高於 (\d+(?:\.\d+)?)% 時可施放，在 (\d+)秒內定期恢復主人最大生命值。（冷卻：(\d+)秒；間隔及恢復比例尚缺）\n詳細數值缺失$/)))
      return result('主人生命值不高於 '+m[1]+'% 時可施放，持續 '+m[2]+'秒恢復主人生命值。恢復間隔：'+P+'秒，恢復比例：最大生命值的 '+P+'%。（冷卻：'+m[3]+'秒）');
    // Gecko damage boost.
    if ((m=text.match(/^(\d+)秒內主人的絕招技能造成的傷害增加 (\d+(?:\.\d+)?)%。（冷卻：(\d+)秒）$/)))
      return result(m[1]+'秒內主人的絕招技能造成的傷害增加 '+m[2]+'%。（冷卻：'+m[3]+'秒）');
    if ((m=text.match(/^(\d+)秒內提高主人絕招技能造成的傷害。（冷卻：(\d+)秒；傷害增幅尚缺）\n詳細數值缺失$/)))
      return result(m[1]+'秒內主人的絕招技能造成的傷害增加 '+P+'%。（冷卻：'+m[2]+'秒）');
    // Sheepdog: preserve the preview qualification on the applicable grades.
    if ((m=text.match(/^(\d+)秒內主人造成的傷害增加 (\d+(?:\.\d+)?)%，快速技能增加 (\d+(?:\.\d+)?)（韓服預覽值）。（冷卻：(\d+)秒）$/)))
      return result(m[1]+'秒內主人造成的傷害增加 '+m[2]+'%，快速技能增加 '+m[3]+'。（冷卻：'+m[4]+'秒）','快速技能為韓服預覽值');
    if ((m=text.match(/^(\d+)秒內提高主人造成的傷害，快速技能增加 (\d+(?:\.\d+)?)。（冷卻：(\d+)秒；傷害增幅尚缺）\n詳細數值缺失$/)))
      return result(m[1]+'秒內主人造成的傷害增加 '+P+'%，快速技能增加 '+m[2]+'。（冷卻：'+m[3]+'秒）');
    // Marten: skill power known; missing attack multiplier is not inferred.
    if ((m=text.match(/^(\d+)秒內主人的技能威力增加 (\d+(?:\.\d+)?)、攻擊力增加 (\d+(?:\.\d+)?)%。（冷卻：(\d+)秒）$/)))
      return result(m[1]+'秒內主人技能威力增加 '+m[2]+'、攻擊力增加 '+m[3]+'%。（冷卻：'+m[4]+'秒）');
    if ((m=text.match(/^(\d+)秒內提升主人的技能威力 (\d+(?:\.\d+)?) 及攻擊力。（冷卻：(\d+)秒；攻擊力增幅尚缺）\n詳細數值缺失$/)))
      return result(m[1]+'秒內主人技能威力增加 '+m[2]+'、攻擊力增加 '+P+'%。（冷卻：'+m[3]+'秒）');
    // Pig: community-reported values must retain their reference status.
    if ((m=text.match(/^(\d+)秒內主人的追加攻擊發動機率增加 (\d+(?:\.\d+)?)%。（冷卻：(\d+)秒）$/)))
      return result(m[1]+'秒內主人的追加攻擊發動機率增加 '+m[2]+'%。（冷卻：'+m[3]+'秒）');
    if ((m=text.match(/^(\d+)秒內提高主人的追加攻擊發動機率。（玩家資料庫參考冷卻：(\d+)秒；機率尚缺）\n詳細數值缺失$/)))
      return result(m[1]+'秒內主人的追加攻擊發動機率增加 '+P+'%。（冷卻：'+m[2]+'秒）','冷卻為玩家資料庫參考值');
    if ((m=text.match(/^玩家資料庫參考：(\d+)秒內提高主人的追加攻擊發動機率 (\d+(?:\.\d+)?)%，冷卻 (\d+)秒。韓服 SS 面板尚待確認。\n詳細數值缺失$/)))
      return result(m[1]+'秒內主人的追加攻擊發動機率增加 '+m[2]+'%。（冷卻：'+m[3]+'秒）','所有數值為玩家資料庫參考，韓服面板待確認');
    return result(text);
  }
  const numberPattern = /(\d+(?:\.\d+)?|\uE000)(%|秒|點|個|名)?/g;
  function partsOf(value) {
    const {text,note} = alignMissing(compactEffect(value));
    const numbers = [], literals = [];
    let last = 0;
    for (const match of text.matchAll(numberPattern)) {
      literals.push(text.slice(last,match.index));
      numbers.push({value:match[1],unit:match[2] || ''});
      last = match.index + match[0].length;
    }
    literals.push(text.slice(last));
    return {text,note,numbers,literals,key:JSON.stringify([literals,numbers.map(n=>n.unit)])};
  }
  function mergeEffects(group) {
    const {literals,numbers} = group[0].parts;
    return literals.map((literal,index) => {
      if (index === numbers.length) return literal;
      const values = group.map(s=>{
        const n=s.parts.numbers[index];
        return n.value===missingNumber ? missingNumber : n.value+n.unit;
      });
      return literal + (values.every(v=>v===values[0]) ? values[0] : values.join('／'));
    }).join('');
  }
  function renderOverviewEffect(el,value) {
    const tokens=String(value).split(/(\uE000|詳細數值缺失)/g);
    el.replaceChildren();
    for(const token of tokens){
      if(!token) continue;
      if(token===missingNumber || token==='詳細數值缺失'){
        const marker=create('span','缺','pet-overview-missing-value');
        marker.title='詳細數值缺失';marker.setAttribute('aria-label','詳細數值缺失');el.append(marker);
      } else el.append(document.createTextNode(token));
    }
  }
  function skillCell(skills) {
    const td = create('td','','pet-overview-skills');
    if (!skills.length) { td.textContent = '—'; return td; }
    const groups = [];
    for (const skill of skills) {
      const parts = partsOf(skill.effect);
      const item = {...skill,parts};
      const last = groups[groups.length - 1];
      if (last && last[0].parts.key === parts.key) last.push(item);
      else groups.push([item]);
    }
    for (const group of groups) {
      const line = create('div','','pet-overview-skill-line');
      const heading = create('div','','pet-overview-skill-heading');
      const labels = [...new Set(group.map(s=>petSkillNameText(s.name).replace(/\s+S{1,2}$/,'')).filter(s=>s !== '詳細數值缺失'))];
      if (labels.length) heading.append(create('strong',labels.join('／'),'pet-overview-skill'));
      heading.append(create('span',group.map(s=>s.grade).join('/'),'pet-overview-grade'));
      line.append(heading);
      const description = create('div','','pet-overview-effect');
      renderOverviewEffect(description,mergeEffects(group));
      const notes = new Map();
      for (const item of group) {
        if (!item.parts.note) continue;
        if (!notes.has(item.parts.note)) notes.set(item.parts.note,[]);
        notes.get(item.parts.note).push(item.grade);
      }
      if(notes.size) description.append(create('small',[...notes].map(([note,grades])=>grades.join('/')+'：'+note).join('；'),'pet-overview-reference-note'));
      line.append(description);
      td.append(line);
    }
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
  function action(text,handler,cls='pet-overview-action') {
    const el = create('button',text,cls); el.type='button';
    el.addEventListener('click',handler); return el;
  }
  function statsPills(r) {
    const pills = create('div','','pet-stat-pills pet-overview-pills');
    if (!r.stats.length) pills.append(create('span','詳細數值缺失','pet-missing-detail'));
    for (const stat of r.stats) pills.append(createPetStatPill(stat));
    return pills;
  }
  function toggleComparison(r,checked) {
    if (checked && comparison.size < maxCompare) comparison.set(rowId(r),r);
    else if (!checked) comparison.delete(rowId(r));
    render();
  }
  function variantRow(r, selected, showSkills) {
    const tr=create('tr','','pet-overview-variant-row');
    const name=create('th','','pet-overview-name'); name.scope='row';
    const choice=create('label','','pet-overview-variant-label');
    const checkbox=create('input'); checkbox.type='checkbox';
    checkbox.checked=comparison.has(rowId(r)); checkbox.disabled=!checkbox.checked && comparison.size>=maxCompare;
    checkbox.setAttribute('aria-label','加入比較：'+variantName(r)+'（'+r.v.rarity+'）');
    checkbox.addEventListener('change',()=>toggleComparison(r,checkbox.checked));
    const names=create('span','','pet-overview-variant-names');
    names.append(coloredName(r),create('small',r.v.ko,'pet-overview-ko'));
    choice.append(checkbox,names); name.append(choice);
    const fixed=create('td','','pet-overview-fixed');
    fixed.append(statsPills(r));
    tr.append(name,fixed);
    if(showSkills) tr.append(skillCell(r.skills.filter(s=>selected.includes(s.grade))));
    return tr;
  }
  function renderComparison() {
    if(comparing && comparison.size<2) comparing=false;
    compareBar.hidden=comparison.size===0 && !comparing;
    comparePicks.replaceChildren(...Array.from(comparison.values()).map(r=>{
      const chip=action('',()=>toggleComparison(r,false),'pet-overview-search-tag pet-overview-pick');
      chip.append(coloredName(r),create('span','×'));
      chip.setAttribute('aria-label','移除比較：'+variantName(r)+'（'+r.v.rarity+'）'); return chip;
    }));
    compareButton.textContent=comparing?'返回總表':'比較（'+comparison.size+'/'+maxCompare+'）';
    compareButton.disabled=!comparing && comparison.size<2;
    compareClear.disabled=!comparison.size;
    table.hidden=comparing;
    comparePanel.hidden=!comparing;
    controls.hidden=comparing;
    if(!comparing){compareButton.textContent='比較（'+comparison.size+'/'+maxCompare+'）';compareButton.disabled=comparison.size<2;return;}
    const pets=Array.from(comparison.values());
    const grid=create('table','','pet-overview-compare-table');
    const head=create('thead'), headRow=create('tr');
    headRow.append(create('th','比較項目'));
    for(const r of pets){
      const th=create('th'); th.scope='col';
      th.setAttribute('aria-label',variantName(r)+'（'+r.v.rarity+'）');
      th.append(coloredName(r),create('small',r.v.ko,'pet-overview-ko'));headRow.append(th);
    }
    head.append(headRow);grid.append(head);
    const body=create('tbody');
    function addLine(label,makeCell){
      const tr=create('tr'), th=create('th',label);th.scope='row';tr.append(th);
      for(const r of pets){const td=create('td');makeCell(td,r);tr.append(td);}body.append(tr);
    }
    addLine('固定同行能力',(td,r)=>td.append(statsPills(r)));
    for(const grade of grades){
      addLine(grade+' 技能',(td,r)=>{
        const applicable=r.v.rarity==='史詩'?grade!=='基礎':grade!=='SS';
        if(!applicable){td.append(create('span','此款不適用','pet-overview-muted'));return;}
        const skill=r.skills.find(s=>s.grade===grade);
        const label=petSkillNameText(skill?.name);
        if(label!=='詳細數值缺失')td.append(create('strong',label,'pet-overview-skill'));
        const effect=create('div','','pet-overview-effect');
        renderPetSkillEffect(effect,compactEffect(skill?.effect));td.append(effect);
      });
    }
    grid.append(body);
    comparePanel.replaceChildren(grid);
  }
  function render() {
    const showSkills = skillToggle.checked;
    const selected = showSkills ? grades : [];
    document.getElementById('petOverviewSkillHead').hidden = !showSkills;
    document.getElementById('petOverviewGradeNote').hidden = !showSkills;
    table.dataset.skillColumns = String(Number(showSkills));
    const all = rows();
    const rarities = new Set(rarityInputs.filter(input=>input.checked).map(input=>input.value));
    raritySummary.textContent = '稀有度：' + (rarities.size===0 || rarities.size===rarityInputs.length ? '全部' : rarities.size===1 ? [...rarities][0] : rarities.size+'種');
    const queries = [...terms,...tokenize(search.value)].map(normalize);
    const statNames = new Set(Object.keys(PET_STAT_META).map(normalize));
    const filtered = all.filter(r => {
      if(rarities.size && rarities.size!==rarityInputs.length && !rarities.has(r.v.rarity)) return false;
      const haystack = normalize([familyName(r),M.displayName(r.v.zh),r.v.zh,r.v.ko,r.v.rarity,...r.stats,...r.skills.flatMap(s=>[s.name,s.effect,s.grade])].join(' '));
      const fixed = r.stats.map(normalize);
      return queries.every(q => statNames.has(q) ? fixed.includes(q) : haystack.includes(q));
    });
    filtered.sort((a,b)=>b.date.localeCompare(a.date));
    count.textContent=filtered.length+' / '+all.length+' 款';
    const frag=document.createDocumentFragment();
    for(const r of filtered) frag.append(variantRow(r,selected,showSkills));
    if(!filtered.length){
      const tr=create('tr'),td=create('td','沒有符合的寵物。');
      td.colSpan=2+Number(showSkills);tr.append(td);frag.append(tr);
    }
    tbody.replaceChildren(frag);
    renderComparison();
  }
  let previousOverflow = '';
  button.addEventListener('click', () => {
    terms = []; composing = false; search.value = ''; comparing=false; skillToggle.checked=false; rarityInputs.forEach(input=>{input.checked=false;}); rarityFilter.open=false; renderTags(); render(); previousOverflow = document.body.style.overflow;
    dialog.showModal(); document.body.style.overflow = 'hidden'; scroll.scrollTop=0; search.focus();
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
  skillToggle.addEventListener('change',render);
  rarityInputs.forEach(input=>input.addEventListener('change',render));
  compareButton.addEventListener('click',()=>{
    if(comparing){comparing=false;render();scroll.scrollTop=listScroll;}
    else if(comparison.size>=2){listScroll=scroll.scrollTop;comparing=true;render();scroll.scrollTop=0;}
  });
  compareClear.addEventListener('click',()=>{comparison.clear();comparing=false;render();});

  document.getElementById('petOverviewClose').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(!rarityFilter.contains(e.target)) rarityFilter.open=false; if(e.target===dialog) dialog.close();});
  dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;button.focus();});
})();
