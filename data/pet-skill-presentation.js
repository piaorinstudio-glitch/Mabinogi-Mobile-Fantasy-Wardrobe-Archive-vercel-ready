// Shared display-only skill wording; raw source and audit values are unchanged.
(() => {
  const M=window.MABI;
  function compactEffect(value) {
    return petSkillEffectText(value)
      .replace(/^\[主動(?:／打擊|\/打擊)?\]\s*/,'')
      .replace(/\n?史詩以上才可使用固有技能。?/g,'')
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
      .replace(/主人使敵人進入破防狀態時可施放。 ?(\d+) 秒內主人的無防備傷害增加 (\d+(?:\.\d+)?)%/g,'主人使敵人進入破防狀態時可施放，提高主人無防備傷害 $2%，持續 $1 秒')
      .replace(/主人鎖定的敵人處於破防狀態時可施放。 ?同行寵物對該敵人造成/g,'主人鎖定的敵人處於破防狀態時可施放，同行寵物對該敵人造成')
      .replace(/可施放，對該敵人造成 (\d+(?:\.\d+)?)% 的近距離傷害/g,'可施放，同行寵物對該敵人造成 $1% 的近距離傷害')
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
    // Point damage and percentage coefficients have different units; retain both.
    if ((m=text.match(/^主人鎖定的敵人處於破防狀態時可施放，同行寵物對該敵人造成 (\d+(?:\.\d+)?) 點近距離傷害。（冷卻：(\d+)秒）$/)))
      return result('主人鎖定的敵人處於破防狀態時可施放，同行寵物對該敵人造成 '+m[1]+'點的近距離傷害。（冷卻：'+m[2]+'秒）');
    if ((m=text.match(/^主人鎖定的敵人處於破防狀態時可施放，同行寵物對該敵人造成 (\d+(?:\.\d+)?)% 的近距離傷害。（冷卻：(\d+)秒；傷害係數，非固定傷害點數）$/)))
      return result('主人鎖定的敵人處於破防狀態時可施放，同行寵物對該敵人造成 '+m[1]+'%的近距離傷害。（冷卻：'+m[2]+'秒）','百分比為傷害係數，非固定傷害點數');
    return result(text);
  }
  const names = {
    wolf:'破防嚎叫', bear:'鬥志爆發', owl:'疾速的振翅', pomeranian:'究極的應援',
    shih:'小小守護者', rabbit:'恢復的祈願', hamster:'小同伴的應援', panda:'連擊的咆哮',
    raccoon:'不屈的願望', fox:'元素淨化', cat:'不許動', norway:'治癒的叫聲',
    pig:'豐饒的祝福', gecko:'終極祈願', retriever:'空隙突襲',
    sheepdog:'迅速的警戒', marten:'兇暴狩獵', otter:'治癒彩虹',
    twMaplePinkbeanCat:'不許動', twMaplePepeBear:'鬥志爆發',
    jjk_gyokuken_20261105:'破防嚎叫', jjk_nue_20261105:'疾速的振翅', ghost_retriever_20261029:'空隙突襲'
  };
  // UI display policy only; all underlying skill grades remain in the source data.
  M.petVisibleSkillGrades=rarity=>rarity==='史詩'?['S','SS']:rarity==='菁英'?['基礎']:[];
  M.petSkillDisplayName=(key,grade,raw)=>names[key] ? names[key]+(grade==='基礎'?'':' '+grade) : raw;
  M.petSkillPresentation=(value,key)=> {
    const normalized=alignMissing(compactEffect(value));
    if(key==='panda')normalized.text=normalized.text.replace(/連段傷害/g,'連擊傷害');
    return normalized;
  };
  M.PET_SKILL_MISSING_TOKEN=missingNumber;
  M.PET_DETAIL_SOURCES.push({title:'寵物固有技能台服用語對照',url:'https://mabi.hongkongfootprint.com/2026/09/mabi-mobile-pet.html',kind:'玩家攻略'}, {title:'原生史詩 S／SS 與其他寵物基礎／S',url:'https://peak.nexon.com/post/2760',kind:'韓服玩家攻略'});
})();
