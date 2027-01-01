// 2027-01-01: verified Korean game tooltips and player guide. No inferred S/SS values.
(() => {
  const M = window.MABI;
  const F = M.PET_SKILL_FAMILIES;
  F.pomeranian.legendEpicEffect = '[主動] 施放時，寵物主人的絕招量補充 10%。（冷卻時間：40 秒）';
  F.pig.baseEffect = '[主動] 施放時，16 秒內寵物主人的追加攻擊發動機率增加 5%。（冷卻時間：50 秒）';
  F.norway.baseEffect = '[主動] 寵物主人的生命值在 50% 以下時可施放。施放後 12 秒內，每 3 秒恢復寵物主人最大生命值的 2.5%。（冷卻時間：40 秒）';
  // The frill Norway collection tooltip explicitly shows the unsuffixed skill,
  // not S or SS. The remaining grades are intentionally not extrapolated.
  M.PET_DETAIL_SOURCES.push(
    {title:'博美犬基本／S／SS 絕招量與冷卻時間（2026/10/14）',url:'https://peak.nexon.com/post/2760',kind:'韓服玩家攻略'},
    {title:'杏色小豬：豐饒的祝福基本技能與 Lv.1 面板（2026/10/12）',url:'https://peak-file.nexon.com/uploads/20261012_0634_d51f3ef9.jpg',kind:'韓服玩家遊戲截圖'},
    {title:'挪威森林貓：治癒的叫聲基本技能面板（2026/10/12）',url:'https://peak-file.nexon.com/uploads/20261012_0638_c5e0586a.jpg',kind:'韓服玩家遊戲截圖'},
    {title:'小狐狸：韓服官方 7/23 說明修正為解除所有持續傷害；台服版本與各階面板另待核對',url:'https://mabinogimobile.nexon.com/News/Update/3505479',kind:'韓服官方更新'}
  );
  // Raw level-one KR panel values: only explicitly visible fixed companion attributes.
  M.PET_KR_LEVEL_ONE = {
    '살구색 아기 돼지': {stats:{'暴擊':14,'破防':14}},
    '프릴 노르웨이 숲 고양이': {stats:{'暴擊':14,'強擊強化':14}}
  };
})();
