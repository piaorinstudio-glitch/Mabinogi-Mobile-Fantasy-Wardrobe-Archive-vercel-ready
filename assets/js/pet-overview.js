(() => {
  'use strict';
  const button = document.getElementById('petOverviewBtn');
  const dialog = document.getElementById('petOverview');
  const search = document.getElementById('petOverviewSearch');
  const tbody = document.getElementById('petOverviewRows');
  const count = document.getElementById('petOverviewCount');
  const tags = document.getElementById('petOverviewTags');
  const grades = ['基礎','S','SS'];
  const toggles = ['petOverviewBase','petOverviewS','petOverviewSS'].map(id => document.getElementById(id));
  const table = dialog?.querySelector('.pet-overview-table');
  const M = window.MABI;
  const purpose = document.getElementById('petOverviewPurpose');
  const rarity = document.getElementById('petOverviewRarity');
  const sort = document.getElementById('petOverviewSort');
  const korean = document.getElementById('petOverviewKorean');
  const expandAll = document.getElementById('petOverviewExpandAll');
  const compareBar = document.getElementById('petOverviewCompareBar');
  const comparePicks = document.getElementById('petOverviewComparePicks');
  const compareButton = document.getElementById('petOverviewCompareBtn');
  const compareClear = document.getElementById('petOverviewCompareClear');
  const comparePanel = document.getElementById('petOverviewComparison');
  const controls = document.getElementById('petOverviewControls');
  const scroll = dialog?.querySelector('.pet-overview-scroll');
  const comparison = new Map();
  const expanded = new Map();
  let previousFilters = '', comparing = false, listScroll = 0;
  const maxCompare = 4;
  // Group only by the existing verified family identifier, not similar clothing or names.
  const familyLabels = {
    cat:'貓咪',retriever:'獵犬',bear:'小熊',fox:'小狐狸',pomeranian:'博美犬',rabbit:'兔子',
    raccoon:'浣熊',wolf:'小狼',owl:'小貓頭鷹',shih:'西施犬',hamster:'倉鼠',panda:'小熊貓',
    norway:'挪威森林貓',pig:'小豬',gecko:'守宮',sheepdog:'英國牧羊犬',marten:'貂',otter:'水獺',
    'unverified-20261217-pet-25':'企鵝'
  };
  const familyPurposes = {
    cat:['debuff'],retriever:['hit'],bear:['damage'],fox:['cleanse'],pomeranian:['ultimate'],
    rabbit:['heal'],raccoon:['defense'],wolf:['damage'],owl:['speed'],shih:['heal'],
    hamster:['damage'],panda:['damage'],norway:['heal'],pig:['damage'],gecko:['damage'],
    sheepdog:['damage','speed'],marten:['damage'],otter:['heal'],twMaplePinkbeanCat:['debuff'],
    twMaplePepeBear:['damage'],ghost_retriever_20261029:['hit'],jjk_gyokuken_20261105:['damage'],jjk_nue_20261105:['speed']
  };
  const purposes = {damage:'傷害增益',speed:'速度／快速技能',hit:'直接傷害',ultimate:'絕招充能',heal:'治療／護盾',defense:'防禦',debuff:'敵人弱化',cleanse:'解除異常',unknown:'用途待確認'};
  const familyName = r => familyLabels[r.key] || M.displayName(r.v.zh) || r.v.ko;
  const variantName = r => M.displayName(r.v.zh) || r.v.ko;
  const rowId = r => r.v.ko + '\u0000' + r.v.rarity;
  if (!button || !dialog || !M || toggles.some(toggle => !toggle) || !table || !tags) return;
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
      return {v,stats,skills,key,date:dates.get(v) || '',purposes:familyPurposes[key] || ['unknown']};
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
      .replace(/冷卻時間：/g,'冷卻：')
      .replace(/([0-9]) 秒/g,'$1秒');
  }
  const numberPattern = /(\d+(?:\.\d+)?)(%|秒|點|個|名)?/g;
  function partsOf(value) {
    const text = compactEffect(value);
    const numbers = [], literals = [];
    let last = 0;
    for (const match of text.matchAll(numberPattern)) {
      literals.push(text.slice(last,match.index));
      numbers.push({value:match[1],unit:match[2] || ''});
      last = match.index + match[0].length;
    }
    literals.push(text.slice(last));
    return {text,numbers,literals,key:JSON.stringify([literals,numbers.map(n=>n.unit)])};
  }
  function mergeEffects(group) {
    const {literals,numbers} = group[0].parts;
    return literals.map((literal,index) => {
      if (index === numbers.length) return literal;
      const values = group.map(s=>s.parts.numbers[index].value + s.parts.numbers[index].unit);
      return literal + (values.every(v=>v===values[0]) ? values[0] : values.join('／'));
    }).join('');
  }
  function skillCell(skills) {
    const td = create('td','','pet-overview-skills');
    if (!skills.length) { td.textContent = '—'; return td; }
    const labels = [...new Set(skills.map(s=>petSkillNameText(s.name).replace(/\s+S{1,2}$/,'')).filter(s=>s !== '詳細數值缺失'))];
    if (labels.length) {
      const name = create('strong',labels.join('／'),'pet-overview-skill');
      td.append(name);
    }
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
      line.append(create('span',group.map(s=>s.grade).join('／'),'pet-overview-grade'));
      const description = create('div','','pet-overview-effect');
      renderPetSkillEffect(description,mergeEffects(group));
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
  function resetToStats(stats) {
    terms = [];
    search.value = '';
    purpose.value = ''; rarity.value = '';
    addTerms(stats); render(); search.focus();
    if (scroll) scroll.scrollTop=0;
  }
  function statsPills(r, clickable=false) {
    const pills = create('div','','pet-stat-pills pet-overview-pills');
    if (!r.stats.length) pills.append(create('span','詳細數值缺失','pet-missing-detail'));
    for (const stat of r.stats) {
      const pill = createPetStatPill(stat);
      if (clickable) {
        const btn=action('',()=>resetToStats([stat]),'pet-overview-stat-button');
        btn.setAttribute('aria-label','尋找同行能力：'+stat);
        btn.title='尋找相同同行能力：'+stat; btn.append(pill); pills.append(btn);
      } else pills.append(pill);
    }
    return pills;
  }
  function toggleComparison(r,checked) {
    if (checked && comparison.size < maxCompare) comparison.set(rowId(r),r);
    else if (!checked) comparison.delete(rowId(r));
    render();
  }
  function variantRow(r, selected, showSkills, inFamily=false) {
    const tr=create('tr','','pet-overview-variant-row');
    const name=create('th','','pet-overview-name'); name.scope='row';
    const choice=create('label','','pet-overview-variant-label');
    const checkbox=create('input'); checkbox.type='checkbox';
    checkbox.checked=comparison.has(rowId(r)); checkbox.disabled=!checkbox.checked && comparison.size>=maxCompare;
    checkbox.setAttribute('aria-label','加入比較：'+variantName(r));
    checkbox.addEventListener('change',()=>toggleComparison(r,checkbox.checked));
    const title=create('span',variantName(r)); choice.append(checkbox,title); name.append(choice);
    if (korean.checked) name.append(create('small',r.v.ko,'pet-overview-ko'));
    name.append(create('span',r.v.rarity,'rarity-badge '+rarityKey(r.v.rarity)));
    const fixed=create('td','','pet-overview-fixed');
    fixed.append(statsPills(r,true));
    if (r.stats.length>=2) fixed.append(action('找相同兩項',()=>resetToStats(r.stats)));
    tr.append(name,fixed);
    if(showSkills){
      // Family header already shows the common skill. Show an individual
      // verified override here only if its actual description differs.
      const changed = r.skills.some(s=>{
        const f=M.PET_SKILL_FAMILIES[r.key] || {};
        const source=s.grade==='基礎'?f.baseEffect:s.grade==='S'?f.epicEffect:f.legendEpicEffect;
        return compactEffect(s.effect)!==compactEffect(source);
      });
      if(inFamily && !changed) {
        const td=create('td','','pet-overview-skills pet-overview-variant-skill');
        td.append(create('span',r.v.rarity==='史詩'?'本款：S／SS':'本款：基礎／S','pet-overview-muted')); tr.append(td);
      } else tr.append(skillCell(r.skills.filter(s=>selected.includes(s.grade))));
    }
    return tr;
  }
  function familyRow(group,selected,showSkills,opened) {
    const tr=create('tr','','pet-overview-family-row');
    const first=group.rows[0];
    const name=create('th','','pet-overview-name'); name.scope='row';
    const title=action((opened?'▾ ':'▸ ')+familyName(first),()=>{
      expanded.set(first.key,!opened); render();
    },'pet-overview-family-toggle');
    title.setAttribute('aria-expanded',String(opened));
    name.append(title);
    const n=group.rows.filter(r=>comparison.has(rowId(r))).length;
    if(n) name.append(create('small','已選 '+n+' 隻','pet-overview-muted'));
    const fixed=create('td','','pet-overview-fixed');
    fixed.append(create('strong',group.rows.length+' 款外觀'));
    const combos=new Set(group.rows.filter(r=>r.stats.length).map(r=>r.stats.slice().sort().join('／')));
    fixed.append(create('small',combos.size?combos.size+' 種同行能力組合':'同行能力待確認','pet-overview-muted'));
    tr.append(name,fixed);
    if(showSkills){
      const f=M.PET_SKILL_FAMILIES[first.key] || {};
      const skills=first.skills.map(s=>({grade:s.grade,name:s.name,effect:s.grade==='基礎'?f.baseEffect:s.grade==='S'?f.epicEffect:f.legendEpicEffect}));
      tr.append(skillCell(skills.filter(s=>selected.includes(s.grade))));
    }
    return tr;
  }
  function renderComparison() {
    if(comparing && comparison.size<2) comparing=false;
    compareBar.hidden=comparison.size===0 && !comparing;
    comparePicks.replaceChildren(...Array.from(comparison.values()).map(r=>{
      const chip=action(variantName(r)+' ×',()=>toggleComparison(r,false),'pet-overview-search-tag pet-overview-pick');
      chip.setAttribute('aria-label','移除比較：'+variantName(r)); return chip;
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
      const th=create('th',variantName(r));
      th.scope='col'; th.append(create('small',r.v.rarity,'pet-overview-muted'));headRow.append(th);
    }
    head.append(headRow);grid.append(head);
    const body=create('tbody');
    function addLine(label,makeCell){
      const tr=create('tr'), th=create('th',label);th.scope='row';tr.append(th);
      for(const r of pets){const td=create('td');makeCell(td,r);tr.append(td);}body.append(tr);
    }
    addLine('固定同行能力',(td,r)=>td.append(statsPills(r)));
    addLine('技能用途',(td,r)=>td.textContent=r.purposes.map(p=>purposes[p]).join('／'));
    addLine('可用階級',(td,r)=>td.textContent=r.v.rarity==='史詩'?'S／SS':'基礎／S');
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
    const selected = grades.filter((_,index)=>toggles[index].checked);
    const showSkills = selected.length > 0;
    document.getElementById('petOverviewSkillHead').hidden = !showSkills;
    table.dataset.skillColumns = String(Number(showSkills));
    const all = rows();
    const queries = [...terms,...tokenize(search.value)].map(normalize);
    const filterKey=JSON.stringify([queries,purpose.value,rarity.value,sort.value]);
    if(filterKey!==previousFilters){expanded.clear();previousFilters=filterKey;}
    const statNames = new Set(Object.keys(PET_STAT_META).map(normalize));
    const filtered = all.filter(r => {
      if(purpose.value && !r.purposes.includes(purpose.value))return false;
      if(rarity.value && r.v.rarity!==rarity.value)return false;
      const haystack = normalize([familyName(r),M.displayName(r.v.zh),r.v.zh,r.v.ko,r.v.rarity,...r.stats,...r.skills.flatMap(s=>[s.name,s.effect,s.grade])].join(' '));
      const fixed = r.stats.map(normalize);
      return queries.every(q => statNames.has(q) ? fixed.includes(q) : haystack.includes(q));
    });
    const groups = new Map();
    for(const r of filtered){
      if(!groups.has(r.key))groups.set(r.key,{rows:[],date:''});
      const group=groups.get(r.key);
      group.rows.push(r); if(r.date>group.date)group.date=r.date;
    }
    const list=Array.from(groups.values());
    if(sort.value==='latest')list.sort((a,b)=>b.date.localeCompare(a.date));
    const autoOpen=queries.length>0||!!rarity.value;
    const isOpen=group=>expanded.get(group.rows[0].key)??autoOpen;
    count.textContent=list.length+' 系列 · '+filtered.length+' / '+all.length+' 款';
    const frag=document.createDocumentFragment();
    for(const group of list) {
      if(group.rows.length===1){frag.append(variantRow(group.rows[0],selected,showSkills));continue;}
      const opened=isOpen(group);
      frag.append(familyRow(group,selected,showSkills,opened));
      if(opened)for(const r of group.rows)frag.append(variantRow(r,selected,showSkills,true));
    }
    if(!filtered.length){
      const tr=create('tr'),td=create('td','沒有符合的寵物。');
      td.colSpan=2+Number(showSkills);tr.append(td);frag.append(tr);
    }
    tbody.replaceChildren(frag);
    const groupList=list.filter(g=>g.rows.length>1);
    const hasClosed=groupList.some(g=>!isOpen(g));
    expandAll.textContent=hasClosed?'全部展開':'全部收合';
    expandAll.disabled=!groupList.length;
    expandAll.onclick=()=>{for(const g of groupList)expanded.set(g.rows[0].key,hasClosed);render();};
    renderComparison();
  }
  let previousOverflow = '';
  button.addEventListener('click', () => {
    terms = []; composing = false; search.value = ''; comparing=false; expanded.clear(); purpose.value=''; rarity.value=''; renderTags(); render(); previousOverflow = document.body.style.overflow;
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
  [...toggles,purpose,rarity,sort,korean].forEach(el=>el.addEventListener('change',render));
  compareButton.addEventListener('click',()=>{
    if(comparing){comparing=false;render();scroll.scrollTop=listScroll;}
    else if(comparison.size>=2){listScroll=scroll.scrollTop;comparing=true;render();scroll.scrollTop=0;}
  });
  compareClear.addEventListener('click',()=>{comparison.clear();comparing=false;render();});

  document.getElementById('petOverviewClose').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
  dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;button.focus();});
})();
