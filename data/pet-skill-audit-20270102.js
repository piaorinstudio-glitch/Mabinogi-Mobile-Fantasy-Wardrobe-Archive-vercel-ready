// 2027-01-02: public player data cross-check; Korean official notices remain authoritative
// for rarity. Unknown dynamic parameters are not estimated. No asset or UI changes.
(() => {
  const M = window.MABI;
  const F = M.PET_SKILL_FAMILIES;
  // Source: 星月酒館 per-variant companion stats; not title bonuses.
  // Its unreleased rare/advanced labels are reversed for some variants; retain official
  // KR rarity and match the specific appearance name, not rarity or family similarity.
  const newStats = {
    '비행사 담비': ['攻擊力','絕招'],
    '신사 담비': ['攻擊力','連段強化'],
    '노랑 담비': ['快速攻擊','快速技能'],
    '앞치마 수달': ['攻擊力','破防'],
    '스카프 수달': ['強擊強化','絕招'],
    '갈색 수달': ['破防','連段強化'],
    '유령 리트리버': ['攻擊力','廣域強化']
  };
  for (const [ko, stats] of Object.entries(newStats)) {
    if (!(M.PET_STATS[ko] || []).length) M.PET_STATS[ko] = stats;
  }
  // Complete parameters, except variants with explicit unresolved dynamic values.
  F.cat.legendEpicEffect = '[主動] 4 秒內降低主人鎖定的一名敵人移動速度 25%。（冷卻時間：10 秒）';
  F.retriever.legendEpicEffect = '[主動／打擊] 主人鎖定的敵人處於破防狀態時可施放，對該敵人造成 250% 的近距離傷害。（冷卻時間：8 秒；傷害係數，非固定傷害點數）';
  F.bear.legendEpicEffect = '[主動] 主人被破防時可施放，使同行寵物自身攻擊力提升 25%，持續 6 秒。（冷卻時間：8 秒）';
  // KR official 2026/07/23 explicitly revised removal of one DoT to all DoTs.
  F.fox.baseEffect = '[主動] 主人受到持續傷害時可施放，解除主人身上的所有持續傷害效果。（冷卻時間：40 秒）';
  F.fox.epicEffect = '[主動] 主人受到持續傷害時可施放，解除主人身上的所有持續傷害效果。（冷卻時間：30 秒）';
  F.fox.legendEpicEffect = '[主動] 主人受到持續傷害時可施放，解除主人身上的所有持續傷害效果。（冷卻時間：20 秒）';
  F.fox.baseNote = '韓服 2026/07/23 官方修正為解除所有持續傷害；各階冷卻時間由玩家資料庫核對。';
  F.raccoon.legendEpicEffect = '[主動] 主人被破防時可施放，增加主人的傷害減少 18。（冷卻時間：8 秒；持續時間尚缺）\n詳細數值缺失';
  F.owl.legendEpicEffect = '[主動] 5 秒內提高主人的技能使用速度、攻擊速度、施法及蓄力速度 15%。（冷卻時間：30 秒）';
  F.hamster.baseEffect = '[主動] 主人強擊傷害提升 8%，持續 10 秒。（冷卻時間：50 秒）';
  F.hamster.legendEpicEffect = '[主動] 主人強擊傷害提升 10%，持續 10 秒。（冷卻時間：50 秒）';
  F.panda.epicEffect = '[主動] 10 秒內提高主人的連段傷害 7%。（冷卻時間：50 秒）';
  F.panda.legendEpicEffect = '[主動] 10 秒內提高主人的連段傷害 8%。（冷卻時間：50 秒）';
  F.norway.epicEffect = '[主動] 主人生命值不高於 50% 時可施放，在 12 秒內定期恢復主人最大生命值。（冷卻時間：40 秒；間隔及恢復比例尚缺）\n詳細數值缺失';
  F.norway.legendEpicEffect = '[主動] 主人生命值不高於 50% 時可施放，在 12 秒內定期恢復主人最大生命值。（冷卻時間：30 秒；間隔及恢復比例尚缺）\n詳細數值缺失';
  // Pig's newer grades are only a reference from a TW unreleased entry with a
  // different provisional skill name; do not conflate it with confirmed KR panels.
  F.pig.epicEffect = '[主動] 18 秒內提高主人的追加攻擊發動機率。（玩家資料庫參考冷卻：55 秒；機率尚缺）\n詳細數值缺失';
  F.pig.legendEpicEffect = '[主動] 玩家資料庫參考：20 秒內提高主人的追加攻擊發動機率 6%，冷卻 60 秒。韓服 SS 面板尚待確認。\n詳細數值缺失';
  F.gecko.legendEpicEffect = '[主動] 28 秒內提高主人絕招技能造成的傷害。（冷卻時間：60 秒；傷害增幅尚缺）\n詳細數值缺失';
  F.sheepdog.legendEpicEffect = '[主動] 28 秒內提高主人造成的傷害，快速技能增加 2。（冷卻時間：60 秒；傷害增幅尚缺）\n詳細數值缺失';
  // For marten, the original Korean S name is retained; newly sourced names are
  // the database's Chinese reference translation, not fabricated Korean tooltips.
  F.marten.base = '兇暴狩獵';
  F.marten.legendEpic = '兇暴狩獵 SS';
  F.marten.baseEffect = '[主動] 18 秒內提升主人的技能威力 2 及攻擊力。（冷卻時間：60 秒；攻擊力增幅尚缺）\n詳細數值缺失';
  F.marten.legendEpicEffect = '[主動] 28 秒內提升主人的技能威力 2 及攻擊力。（冷卻時間：60 秒；攻擊力增幅尚缺）\n詳細數值缺失';
  F.otter.base = '治癒彩虹';
  F.otter.baseEffect = '[主動] 恢復主人最大生命值的 3%。（冷卻時間：14 秒）';
  F.otter.legendEpicEffect = '[主動] 恢復主人最大生命值的 5%。（冷卻時間：14 秒）';
  F.ghost_retriever_20261029.base = '空隙突襲';
  F.ghost_retriever_20261029.epic = '空隙突襲 S';
  F.ghost_retriever_20261029.baseEffect = '[主動／打擊] 主人鎖定的敵人處於破防狀態時可施放，對該敵人造成 150% 的近距離傷害。（冷卻時間：8 秒）';
  F.ghost_retriever_20261029.epicEffect = '[主動／打擊] 主人鎖定的敵人處於破防狀態時可施放，對該敵人造成 200% 的近距離傷害。（冷卻時間：8 秒）';
  // Ghost is born Elite; its Legendary skill is S, not SS.
  F.twMaplePinkbeanCat.legendEpic = '不許動 SS';
  F.twMaplePinkbeanCat.legendEpicEffect = F.cat.legendEpicEffect;
  F.twMaplePepeBear.legendEpic = '鬥志爆發 SS';
  F.twMaplePepeBear.legendEpicEffect = F.bear.legendEpicEffect;
  F.jjk_gyokuken_20261105.legendEpic = '破防嚎叫 SS';
  F.jjk_gyokuken_20261105.legendEpicEffect = '[主動] 主人鎖定的敵人處於破防狀態時可施放，提高主人無防備傷害 4%，持續 8 秒。（冷卻時間：8 秒）';
  F.jjk_nue_20261105.legendEpic = '疾速的振翅 SS';
  F.jjk_nue_20261105.legendEpicEffect = F.owl.legendEpicEffect;

  // Item-level links distinguish player database facts from official notices and
  // older screenshot/film evidence already present in PET_DETAIL_SOURCES.
  const star = 'https://starmoon.game-db.tw/game-data/pets/';
  const sources = [
    ['貂：飛行員、紳士、黃貂同行能力（原生稀有度以韓服公告為準）','飛行員貂'],
    ['紳士貂：固定同行能力及技能','紳士貂'],
    ['黃貂：固定同行能力及技能','黃貂'],
    ['婚禮貂：SS 持續時間與技能威力','婚禮貂'],
    ['圍裙水獺：固定同行能力及基本技能','圍裙水獺'],
    ['圍巾水獺：固定同行能力及基本技能','圍巾水獺'],
    ['褐色水獺：固定同行能力及基本技能','褐色水獺'],
    ['水手水獺：S／SS 治療比例與冷卻','水手水獺'],
    ['幽靈獵犬：固定同行能力及基本／S 傷害係數','幽靈獵犬'],
    ['燕尾服貓：SS 緩速','燕尾服貓'],
    ['白色獵犬：SS 傷害係數','白色獵犬'],
    ['白色小熊：SS 攻擊力','白色小熊'],
    ['黑色小狐狸：S／SS 元素淨化','黑色小狐狸'],
    ['白色小狐狸：基本元素淨化','白色小狐狸'],
    ['淺灰色浣熊：SS 部分數值','淺灰色浣熊'],
    ['白色小貓頭鷹：SS 振翅','白色小貓頭鷹'],
    ['黃金倉鼠：SS 強擊','黃金倉鼠'],
    ['棕色倉鼠：基本強擊','棕色倉鼠'],
    ['紅色小熊貓：S／SS 傷害增幅','紅色小熊貓'],
    ['荷葉邊挪威森林貓：S／SS 部分數值','荷葉邊挪威森林貓'],
    ['皇家小豬：S／SS 參考值，韓服面板待核對','小豬史詩'],
    ['小龍壁虎：SS 持續時間','小龍壁虎'],
    ['慶典英國牧羊犬：SS 部分數值','慶典英國牧羊犬'],
    ['快樂粉豆貓：SS 緩速（聯動獨立條目）','快樂粉豆貓'],
    ['企鵝王與小熊：SS 攻擊（聯動獨立條目）','企鵝王與小熊'],
    ['玉犬．渾：SS 無防備傷害','玉犬．渾'],
    ['鵺：SS 振翅（聯動獨立條目）','鵺']
  ];
  for (const [title, slug] of sources) M.PET_DETAIL_SOURCES.push({title:'星月酒館｜'+title,url:star+encodeURIComponent(slug)+'/',kind:'台灣玩家資料庫（非官方，2027/01/02 核對）'});
})();
