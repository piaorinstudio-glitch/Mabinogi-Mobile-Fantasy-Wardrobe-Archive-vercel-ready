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
  const mobileOverview = () => window.matchMedia('(max-width:760px)').matches;
  let maxCompare = mobileOverview() ? 2 : 4;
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
    return variants.map(v => {
      const key = M.PET_FAMILY_BY_KO[v.ko] || v.ko;
      const family = M.PET_SKILL_FAMILIES[key] || {};
      const tw = M.PET_TW_LEVEL_ONE?.[v.ko];
      const stats = M.PET_STATS[v.ko] || [];
      const skills = [
        {grade:'基礎',name:family.base,effect:tw?.baseEffect ?? family.baseEffect},
        {grade:'S',name:family.epic,effect:tw?.epicEffect ?? family.epicEffect},
        {grade:'SS',name:family.legendEpic,effect:family.legendEpicEffect}
      ].filter(s => M.petVisibleSkillGrades(v.rarity).includes(s.grade)).map(s=>({...s,key,name:M.petSkillDisplayName(key,s.grade,s.name)}));
      return {v,stats,skills,key,date:dates.get(v) || ''};
    });
  };
  // Presentation-only normalization of equivalent wording. Conditions, units,
  // source qualifiers and unknown values remain intact. Unmatched effects
  // stay separate; never infer a number or blend fixed points with percentages.
  const missingNumber = M.PET_SKILL_MISSING_TOKEN;
  const numberPattern = /(\d+(?:\.\d+)?|\uE000)(%|秒|點|個|名)?/g;
  function partsOf(value,key) {
    const {text,note} = M.petSkillPresentation(value,key);
    const numbers = [], literals = [];
    let last = 0;
    for (const match of text.matchAll(numberPattern)) {
      literals.push(text.slice(last,match.index));
      numbers.push({value:match[1],unit:match[2] || ''});
      last = match.index + match[0].length;
    }
    literals.push(text.slice(last));
    return {text,note,numbers,literals,key:JSON.stringify([literals,numbers.map((n,i)=>key==='retriever'&&i===0&&['點','%'].includes(n.unit)?'damage':n.unit)])};
  }
  function gradeSpan(grade, value, className) {
    const span=create('span',value,className);
    span.dataset.grade=grade;
    return span;
  }
  function appendOverviewText(el,value) {
    const tokens=String(value).split(/(\uE000|詳細數值缺失)/g);
    for(const token of tokens) {
      if(!token) continue;
      if(token===missingNumber || token==='詳細數值缺失') {
        const marker=create('span','缺','pet-overview-missing-value');
        marker.title='詳細數值缺失';
        marker.setAttribute('aria-label','詳細數值缺失');
        el.append(marker);
      } else el.append(document.createTextNode(token));
    }
  }
  function renderMergedOverviewEffect(el,group) {
    el.replaceChildren();
    const {literals,numbers}=group[0].parts;
    for(let i=0;i<literals.length;i++) {
      appendOverviewText(el,literals[i]);
      if(i===numbers.length) break;
      const values=group.map(s=>{
        const n=s.parts.numbers[i];
        return n.value===missingNumber ? missingNumber : n.value+n.unit;
      });
      if(values.length>1&&values.every(v=>v===values[0])) {
        appendOverviewText(el,values[0]);
      } else {
        values.forEach((value,index)=>{
          if(index)el.append(document.createTextNode('/'));
          if(value===missingNumber)appendOverviewText(el,value);
          else el.append(gradeSpan(group[index].grade,value,'pet-overview-grade-value'));
        });
      }
    }
  }
  function skillCell(skills) {
    const td = create('td','','pet-overview-skills');
    if (!skills.length) return td;
    const groups = [];
    for (const skill of skills) {
      const parts = partsOf(skill.effect,skill.key);
      const item = {...skill,parts};
      const last = groups[groups.length - 1];
      if (last && last[0].parts.key === parts.key) last.push(item);
      else groups.push([item]);
    }
    for (const group of groups) {
      const line = create('div','','pet-overview-skill-line');
      const heading = create('div','','pet-overview-skill-heading');
      const labels = [...new Set(group.map(s=>petSkillNameText(s.name).replace(/\s+S{1,2}$/,'')).filter(s=>s !== '詳細數值缺失'))];
      if (labels.length) heading.append(create('strong',labels.join('/'),'pet-overview-skill'));
      const gradeLabel=create('span','','pet-overview-grade');
      group.forEach((s,index)=>{
        if(index)gradeLabel.append(document.createTextNode('/'));
        gradeLabel.append(gradeSpan(s.grade,s.grade,'pet-overview-grade-token'));
      });
      heading.append(gradeLabel);
      line.append(heading);
      const description = create('div','','pet-overview-effect');
      renderMergedOverviewEffect(description,group);
      const notes = new Map();
      for (const item of group) {
        if (!item.parts.note) continue;
        if (!notes.has(item.parts.note)) notes.set(item.parts.note,[]);
        notes.get(item.parts.note).push(item.grade);
      }
      if(notes.size) {const note=[...notes].map(([note,grades])=>grades.join('/')+'：'+note).join('；'); description.title=note; description.setAttribute('aria-label',description.textContent+'；'+note);}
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
    for(const grade of grades.filter(g=>pets.some(r=>r.skills.some(s=>s.grade===g)))){
      addLine(grade+' 技能',(td,r)=>{
        const skill=r.skills.find(s=>s.grade===grade);
        if(!skill)return;
        const label=petSkillNameText(skill?.name).replace(/\s+S{1,2}$/,'');
        if(label!=='詳細數值缺失')td.append(create('strong',label,'pet-overview-skill'));
        const effect=create('div','','pet-overview-effect');
        renderPetSkillEffect(effect,skill?.effect,r.key);td.append(effect);
      });
    }
    grid.append(body);
    comparePanel.replaceChildren(grid);
  }
  function render() {
    const showSkills = skillToggle.checked;
    const selected = showSkills ? grades : [];
    document.getElementById('petOverviewSkillHead').hidden = !showSkills;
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
    filtered.sort((a,b)=>a.date.localeCompare(b.date));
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
    maxCompare = mobileOverview() ? 2 : 4;
    while(comparison.size > maxCompare) comparison.delete([...comparison.keys()].at(-1));
    terms = []; composing = false; search.value = ''; comparing=false; skillToggle.checked=false; rarityInputs.forEach(input=>{input.checked=false;}); rarityFilter.open=false; renderTags(); render(); previousOverflow = document.body.style.overflow;
    dialog.showModal(); document.body.style.overflow = 'hidden'; scroll.scrollTop=0; scroll.scrollLeft=0;
    if(mobileOverview()) { search.placeholder='搜尋名稱、能力或技能'; document.getElementById('petOverviewClose').focus({preventScroll:true}); }
    else { search.placeholder='搜尋名稱、能力或技能（空白/Enter 新增條件）'; search.focus(); }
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
  skillToggle.addEventListener('change',()=>{
    if(!mobileOverview()){render();return;}
    const top=scroll.getBoundingClientRect().top+(table.tHead?.getBoundingClientRect().height||0);
    const rowsBefore=[...tbody.rows];
    const position=rowsBefore.findIndex(row=>row.getBoundingClientRect().bottom>top);
    const delta=position<0?0:rowsBefore[position].getBoundingClientRect().top-top;
    render();
    const next=tbody.rows[position];
    if(next) scroll.scrollTop+=next.getBoundingClientRect().top-top-delta;
  });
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
