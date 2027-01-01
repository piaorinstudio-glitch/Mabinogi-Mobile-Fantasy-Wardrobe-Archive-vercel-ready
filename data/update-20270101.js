// 2027-01-01: KR 2026-12-31 limited pet; TW 2026-12-30 status audit.
// Loaded after the 2026-12-17 updates and before the renderer.
(() => {
  'use strict';
  const M = window.MABI;
  const ko = '붉은 양탈 아기 늑대';
  const id = 'pet-27';
  if (!M || !Array.isArray(M.DATA) || !(M.TW_CURRENT_IDS instanceof Set) || !(M.TW_RELEASED_IDS instanceof Set)) throw new Error('Missing wardrobe data');
  if (M.DATA.some(x => x.id === id || x.ko === ko || (x.variants || []).some(v => v.ko === ko))) throw new Error('Duplicate new pet: ' + id);
  const pet = {
    id, type:'pet', typeLabel:'寵物', number:26,
    zh:'紅色羊裝小狼（暫譯）', ko, nameStatus:'provisional',
    lines:['紅色羊裝小狼（暫譯）',ko],
    date:'2026-12-31', year:'2026', endDate:'2027-01-14T05:59:00+09:00',
    notice:'https://mabinogimobile.nexon.com/News/Notice/3611084',
    sourceImage:'https://dszw1qtcnsa5e.cloudfront.net/community/20261229/4fbd429f-293d-496c-a2e2-21039bf91ea0/1%EA%B2%8C%EC%8B%9C%EA%B8%80%EB%82%B4%EB%B6%80%EC%9D%B4%EB%AF%B8%EC%A7%80900x7501.png',
    image:'image/pet-27.png', imageNote:'', latest:true, kind:'限定', priceMCash:4900,
    variants:[{zh:'紅色羊裝小狼',ko,rarity:'菁英'}],
    notes:[
      '韓服雪花特殊套組，4,900 M Cash，每角色限購1次；含菁英寵物1、頂級寵物票券20、寵物票券20、未加工黃金原石30；商城點數490。',
      '韓服2026/12/31維護後至2027/01/14 05:59（韓國時間；台灣04:59）。台服正式譯名及推出日期尚未確認。',
      '固有技能、升階技能、固定同行能力：資料缺失（尚未找到可核實資料）。'
    ]
  };
  M.DATA.push(pet);
  const family = 'unverified-20261231-pet-27';
  M.PET_FAMILY_BY_KO[ko] = family;
  M.PET_SKILL_FAMILIES[family] = {base:'資料缺失',baseEffect:'資料缺失',epic:'資料缺失',epicEffect:'資料缺失',legendEpic:'資料缺失',legendEpicEffect:'資料缺失'};
  M.PET_STATS[ko] = [];

  const raccoon = M.DATA.find(x => x.id === 'pet-11');
  if (!raccoon || raccoon.ko !== '스노우맨 라쿤' || raccoon.twEndDate !== '2026-12-30T05:59:00+08:00') throw new Error('TW snowman raccoon mismatch');
  if (Date.now() >= Date.parse(raccoon.twEndDate)) M.TW_CURRENT_IDS.delete(raccoon.id);
  M.TW_RELEASED_IDS.add(raccoon.id);
  M.TW_STATUS_UPDATED = '2026-12-30';
  M.TW_STATUS_SOURCES = [...(M.TW_STATUS_SOURCES || []),
    {label:'台服 12/09 雪人浣熊（12/30結束）',url:'https://forum.nexon.com/MabinogiMobileTW/board_view?board=7125&thread=3594956'},
    {label:'台服 12/30 新套組',url:'https://forum.nexon.com/MabinogiMobileTW/board_view?board=7125&thread=3614510'}];
})();
