// 2026-12-17 KR Season 3 / 2026-12-16 TW rotation and missed 12/09 release.
// Loaded after previous updates, before app.js; original images & historical records preserved.
(() => {
  'use strict';
  const M = window.MABI;
  if (!M || !Array.isArray(M.DATA) || !(M.TW_CURRENT_IDS instanceof Set) || !(M.TW_RELEASED_IDS instanceof Set)) throw new Error('Missing wardrobe data');
  const byId = new Map(M.DATA.map(item => [item.id, item]));
  const additions = [
  {
    "id": "lucky-45",
    "type": "lucky",
    "typeLabel": "幸運箱",
    "number": 43,
    "zh": "疾速滑坡（暫譯）",
    "ko": "래피드 슬로프",
    "nameStatus": "provisional",
    "lines": [
      "疾速滑坡（暫譯）",
      "래피드 슬로프",
      "套裝｜疾速滑坡",
      "래피드 슬로프 고글 비니／슈트／글러브／부츠"
    ],
    "date": "2026-12-17",
    "year": "2026",
    "notice": "https://mabinogimobile.nexon.com/News/Notice/3605154",
    "sourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/28f66b3d-8529-4bae-9991-ea5c8f8e1510/2%EA%B2%8C%EC%8B%9C%EA%B8%80%EB%82%B4%EB%B6%80%EC%9D%B4%EB%AF%B8%EC%A7%80900x750.png",
    "image": "image/lucky-45.png",
    "latest": true,
    "endDate": "2027-01-14T05:59:00+09:00",
    "notes": [
      "頂級時裝票券 1 張／次；史詩四件：護目鏡毛帽、滑雪服、手套及靴子；50／100 抽分別有菁英／本系列精選包獎勵。"
    ]
  },
  {
    "id": "lucky-46",
    "type": "lucky",
    "typeLabel": "幸運箱",
    "number": 44,
    "zh": "和煦寒冬（暫譯）",
    "ko": "클레멘트 이베르",
    "nameStatus": "provisional",
    "lines": [
      "和煦寒冬（暫譯）",
      "클레멘트 이베르",
      "套裝｜和煦寒冬",
      "클레멘트 이베르 햇／후드 코트／하프 글러브／부츠"
    ],
    "date": "2026-12-17",
    "year": "2026",
    "notice": "https://mabinogimobile.nexon.com/News/Notice/3605154",
    "sourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/340ebf15-667b-493b-be88-b5d28c1a1e74/3%EA%B2%8C%EC%8B%9C%EA%B8%80%EB%82%B4%EB%B6%80%EC%9D%B4%EB%AF%B8%EC%A7%80900x750.png",
    "image": "image/lucky-46.png",
    "latest": true,
    "endDate": "2027-01-14T05:59:00+09:00",
    "notes": [
      "頂級時裝票券 1 張／次；史詩四件：帽、男女連帽外套、半指手套及靴子；50／100 抽有額外獎勵。"
    ]
  },
  {
    "id": "pass-15",
    "type": "pass",
    "typeLabel": "冒險家通行證",
    "number": 15,
    "zh": "雲端飛行（暫譯）",
    "ko": "클라우드 플라이트",
    "nameStatus": "provisional",
    "lines": [
      "雲端飛行（暫譯）",
      "클라우드 플라이트",
      "護目鏡｜클라우드 플라이트 고글",
      "收藏包｜클라우드 플라이트 컬렉션 백"
    ],
    "date": "2026-12-17",
    "year": "2026",
    "notice": "https://mabinogimobile.nexon.com/News/Notice/3605150",
    "sourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/1e4f3fd4-a567-426b-9cb8-4a5c4f9ff0dc/6%EA%B2%8C%EC%8B%9C%EA%B8%80%EB%82%B4%EB%B6%80%EC%9D%B4%EB%AF%B8%EC%A7%80900x750.png",
    "image": "image/pass-15.png",
    "latest": true,
    "endDate": "2027-02-04T05:59:00+09:00",
    "priceMCash": 1980,
    "notes": [
      "頂級通行證70階：第5階護目鏡，第25階收藏包（帽、男女套裝、手套、靴子）。",
      "第25階領取後可另購同款收藏包：2027/02/04 05:59 KST前1,000 M Cash，其後2,000 M Cash至2027/03/04 05:59 KST；不重複建立同外觀卡片。"
    ]
  },
  {
    "id": "package-13",
    "type": "package",
    "typeLabel": "全套套組",
    "number": 9,
    "zh": "伊斯卡爾德・雷亞斯（暫譯）",
    "ko": "이스칼드 레아스",
    "nameStatus": "provisional",
    "lines": [
      "伊斯卡爾德・雷亞斯（暫譯）",
      "이스칼드 레아스"
    ],
    "date": "2026-12-17",
    "year": "2026",
    "notice": "https://mabinogimobile.nexon.com/News/Notice/3605156",
    "sourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/d29865f9-3a00-45d3-b536-d4d7da6535a9/7%EA%B2%8C%EC%8B%9C%EA%B8%80%EB%82%B4%EB%B6%80%EC%9D%B4%EB%AF%B8%EC%A7%80900x750.png",
    "image": "image/package-13.png",
    "latest": true,
    "endDate": "2027-03-25T05:59:00+09:00",
    "priceMCash": 3980,
    "notes": [
      "限期全套套組；包含時裝武器選擇盒、收藏包、稱號、戰士熊坐騎選擇箱、星光稜鏡與套組點數；交易所可交易整包一次，個別內容物不可交易。"
    ]
  },
  {
    "id": "legend-8",
    "type": "legend",
    "typeLabel": "傳說時裝",
    "number": 8,
    "zh": "星際貓（暫譯）",
    "ko": "아스트로캣",
    "nameStatus": "provisional",
    "lines": [
      "星際貓（暫譯）",
      "아스트로캣",
      "一般版",
      "長袍版"
    ],
    "date": "2026-12-17",
    "year": "2026",
    "notice": "https://mabinogimobile.nexon.com/News/Notice/3605158",
    "sourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/b8fd2f70-339e-4d41-9385-c07c6ee0eabe/%EC%95%84%EC%8A%A4%ED%8A%B8%EB%A1%9C%EC%BA%A3%EC%A0%84%EC%84%A4%ED%8C%A8%EC%85%98%EC%9E%A5%EB%B9%84.png",
    "image": "image/legend-8.png",
    "latest": true,
    "endDate": "2027-03-25T05:59:00+09:00",
    "regularImage": "image/legend-8.png",
    "hoodedImage": "image/legend-8-robe.png",
    "robeSourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/6ffa6276-a00c-4e31-bcf7-5d0056d05974/%EC%95%84%EC%8A%A4%ED%8A%B8%EB%A1%9C%EC%BA%A3%EC%A0%84%EC%84%A4%EB%A1%9C%EB%B8%8C.png",
    "imageMode": "regular",
    "notes": [
      "史詩時裝合成；集滿四件解鎖長袍專屬任務與跳躍落地動作。長袍亦可至2027/04/15 05:59 KST於商城點數商店取得。",
      "第8代4件效果：攻擊力+450、防禦力+450、最終傷害+3%；3件所有能力值+220；單件部位防禦+10%、耐久消耗-40%、魅力+4000。"
    ]
  },
  {
    "id": "pet-25",
    "type": "pet",
    "typeLabel": "寵物",
    "number": 24,
    "zh": "企鵝系列（暫譯）",
    "ko": "펭귄",
    "nameStatus": "provisional",
    "lines": [
      "企鵝系列（暫譯）",
      "펭귄"
    ],
    "date": "2026-12-17",
    "year": "2026",
    "notice": "https://mabinogimobile.nexon.com/News/Notice/3605153",
    "sourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/34287164-90d9-4dc9-8453-3a8ef224f566/10%EA%B2%8C%EC%8B%9C%EA%B8%80%EB%82%B4%EB%B6%80%EC%9D%B4%EB%AF%B8%EC%A7%80900x750.png",
    "image": "image/pet-25-penguin.png",
    "latest": true,
    "kind": "常規",
    "endDate": "2027-02-11T05:59:00+09:00",
    "imageNote": "",
    "variants": [
      {
        "zh": "皇家企鵝",
        "ko": "로얄 펭귄",
        "rarity": "史詩"
      },
      {
        "zh": "紳士企鵝",
        "ko": "젠틀 펭귄",
        "rarity": "菁英"
      },
      {
        "zh": "圍巾企鵝",
        "ko": "머플러 펭귄",
        "rarity": "稀有"
      },
      {
        "zh": "灰色企鵝",
        "ko": "회색 펭귄",
        "rarity": "高級"
      }
    ],
    "notes": [
      "頂級寵物票券1張／次，50/100/150及200抽額外提籃獎勵。",
      "皇家企鵝的朋友（稱號）配戴：力量+50、幸運+50；持有：攻擊+20、防禦+20、連段強化+130。非固定同行能力。",
      "四稀有度固有技能名稱、效果、升階技能與固定同行能力未有可核實公開數據：資料缺失。"
    ]
  },
  {
    "id": "pet-26",
    "type": "pet",
    "typeLabel": "寵物",
    "number": 25,
    "zh": "雪花慶典小熊（暫譯）",
    "ko": "눈꽃 축제 아기 곰",
    "nameStatus": "provisional",
    "lines": [
      "雪花慶典小熊（暫譯）",
      "눈꽃 축제 아기 곰"
    ],
    "date": "2026-12-17",
    "year": "2026",
    "notice": "https://mabinogimobile.nexon.com/News/Notice/3605152",
    "sourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/218e82ec-b0dd-4e19-b1b6-852238f6dbbc/12%EA%B2%8C%EC%8B%9C%EA%B8%80%EB%82%B4%EB%B6%80%EC%9D%B4%EB%AF%B8%EC%A7%80900x7501.png",
    "image": "image/pet-26.png",
    "latest": true,
    "kind": "限定",
    "endDate": "2027-01-14T05:59:00+09:00",
    "priceMCash": 4900,
    "variants": [
      {
        "zh": "雪花慶典小熊",
        "ko": "눈꽃 축제 아기 곰",
        "rarity": "菁英"
      }
    ],
    "imageNote": "",
    "notes": [
      "期間限定特殊套組4,900 M Cash，每角色限購1次；附頂級寵物票券20、寵物票券20、未加工黃金原石30。",
      "固有技能、升階技能、固定同行能力：資料缺失（未有可核實資料）。"
    ]
  },
  {
    "id": "abyss-4",
    "type": "abyss",
    "typeLabel": "深淵副本時裝",
    "number": 4,
    "zh": "暗影絲絨（暫譯）",
    "ko": "움브라 벨벳",
    "nameStatus": "provisional",
    "lines": [
      "暗影絲絨（暫譯）",
      "움브라 벨벳",
      "12/21 開放｜12/17 公告"
    ],
    "date": "2026-12-21",
    "year": "2026",
    "notice": "https://mabinogimobile.nexon.com/News/Update/3605161",
    "sourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/1aeae105-bbd8-4ccd-b82d-dad55ccfc3cf/%EB%A3%AC%EB%8B%A4%EC%96%B4%EB%B9%84%EC%8A%A4%ED%8C%A8%EC%85%98%EC%9E%A5%EB%B9%84%EC%9B%80%EB%B8%8C%EB%9D%BC%EB%B2%A8%EB%B2%B3.png",
    "image": "image/abyss-4.png",
    "latest": true,
    "announcedDate": "2026-12-17",
    "availableFrom": "2026-12-21T06:00:00+09:00",
    "origin": "倫達深淵新區域｜룬다 어비스",
    "notes": [
      "12/21韓國時間06:00（台灣05:00）開放倫達深淵三個新區域（해저에 버려진 신전、환영의 닻、진홍의 요람）；入門至困難難度反覆通關特殊戰利品可機率取得單部位或時裝選擇箱（可交易一次）。"
    ]
  },
  {
    "id": "raid-6",
    "type": "raid",
    "typeLabel": "團隊副本時裝",
    "number": 6,
    "zh": "太陽君主頭飾（暫譯）",
    "ko": "솔 모나크 헤드피스",
    "nameStatus": "provisional",
    "lines": [
      "太陽君主頭飾（暫譯）",
      "솔 모나크 헤드피스",
      "12/21 開放｜12/17 公告"
    ],
    "date": "2026-12-21",
    "year": "2026",
    "notice": "https://mabinogimobile.nexon.com/News/Update/3605161",
    "sourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/4ba39190-bf21-4d12-8fea-822ebc9c2690/%EC%86%94%EB%AA%A8%EB%82%98%ED%81%AC%ED%97%A4%EB%93%9C%ED%94%BC%EC%8A%A4%EC%B8%A1%EB%A9%B4.png",
    "image": "image/raid-6-side.png",
    "latest": true,
    "announcedDate": "2026-12-17",
    "availableFrom": "2026-12-21T06:00:00+09:00",
    "origin": "克拉泰亞團隊副本（暫譯）｜크라테야 레이드",
    "frontImage": "image/raid-6.png",
    "frontSourceImage": "https://dszw1qtcnsa5e.cloudfront.net/community/20261216/01b534a2-fc42-4eed-81e7-1e96095fd537/%EC%86%94%EB%AA%A8%EB%82%98%ED%81%AC%ED%97%A4%EB%93%9C%ED%94%BC%EC%8A%A4%EC%A0%95%EB%A9%B4.png",
    "notes": [
      "12/21韓國時間06:00（台灣05:00）開放克拉泰亞；困難難度特殊戰利品可機率取得頭飾（不可交易）或頭飾時裝箱（可交易一次）。"
    ]
  }
];
  for (const item of additions) {
    if (byId.has(item.id) || M.DATA.some(old => old.type === item.type && old.ko === item.ko)) throw new Error('Duplicate new card: '+item.id);
    M.DATA.push(item); byId.set(item.id,item);
  }
  for (const id of ['lucky-43','lucky-44','pass-14','legend-7']) if (byId.has(id)) byId.get(id).latest=false;
  const reruns = [
  {
    "id": "lucky-1",
    "ko": "피어나는 봄빛",
    "date": "2026-12-03",
    "endDate": "2027-01-14T05:59:00+09:00",
    "notice": "https://mabinogimobile.nexon.com/News/Notice/3592476",
    "note": "僅盛放春光／春之祭典復刻，非同卡的星之誓約；頂級時裝票券1張。"
  },
  {
    "id": "lucky-4",
    "ko": "봄 운동회",
    "date": "2026-12-03",
    "endDate": "2027-01-14T05:59:00+09:00",
    "notice": "https://mabinogimobile.nexon.com/News/Notice/3592476",
    "note": "春季運動會復刻，史詩內容與原版相同；頂級時裝票券1張。"
  },
  {
    "id": "pet-7",
    "ko": "햄스터",
    "date": "2026-12-17",
    "endDate": "2027-02-11T05:59:00+09:00",
    "notice": "https://mabinogimobile.nexon.com/News/Notice/3605153",
    "note": "倉鼠幸運箱韓服復刻（提籃與企鵝池內容有差異）；原有稀有度與技能資料保留。"
  }
];
  for (const {id,ko,...rerun} of reruns) {
    const item=byId.get(id); if (!item || item.ko!==ko) throw new Error('KR rerun mismatch: '+id);
    item.krReruns=[...(item.krReruns||[]),rerun];
    item.notes=[...(item.notes||[]),'韓服復刻 '+rerun.date+' 至 '+rerun.endDate+'：'+rerun.note];
  }
  const updates = [
  {
    "id": "pass-6",
    "ko": "패스시커",
    "zh": "尋路者",
    "twDate": "2026-12-16",
    "twEndDate": "2027-01-13T05:59:00+08:00",
    "twNotice": "https://forum.nexon.com/mabinogimobiletw/7125?threadId=3605141",
    "priceMCash": 1980,
    "notes": [
      "台服12/16 冒險家通行證：1,980 M幣、70階；第5階神秘鑰匙耳環，第25階尋路者收藏包。"
    ]
  },
  {
    "id": "lucky-18",
    "ko": "겨울의 오솔길",
    "zh": "冬日小徑",
    "lines": [
      "冬日小徑",
      "겨울의 오솔길",
      "套裝｜舒適泰迪熊",
      "코니 테디베어"
    ],
    "twDate": "2026-12-16",
    "twEndDate": "2027-01-13T05:59:00+08:00",
    "twNotice": "https://forum.nexon.com/mabinogimobiletw/7125?threadId=3605139",
    "notes": [
      "頂級時裝票券1張／次；50／100次額外精選包。"
    ]
  },
  {
    "id": "lucky-19",
    "ko": "빙해의 숨결",
    "zh": "冰海氣息",
    "lines": [
      "冰海氣息",
      "빙해의 숨결",
      "套裝｜冬日戰士",
      "빈터 크리거"
    ],
    "twDate": "2026-12-16",
    "twEndDate": "2027-01-13T05:59:00+08:00",
    "twNotice": "https://forum.nexon.com/mabinogimobiletw/7125?threadId=3605139",
    "notes": [
      "頂級時裝票券1張／次；50／100次額外精選包。"
    ]
  },
  {
    "id": "lucky-38",
    "ko": "루센트 오스",
    "zh": "璀璨誓言",
    "lines": [
      "璀璨誓言",
      "루센트 오스",
      "套裝｜璀璨誓言",
      "루센트 오스"
    ],
    "twDate": "2026-12-16",
    "twEndDate": "2027-01-13T05:59:00+08:00",
    "twNotice": "https://forum.nexon.com/mabinogimobiletw/7125?threadId=3605139",
    "notes": [
      "頂級時裝票券1張／次；50／100次額外精選包。台韓官方預覽已目視比對同款。"
    ]
  },
  {
    "id": "pet-9",
    "ko": "레서판다",
    "zh": "小熊貓系列",
    "twDate": "2026-12-16",
    "twEndDate": "2027-01-13T05:59:00+08:00",
    "twNotice": "https://forum.nexon.com/mabinogimobiletw/7125?threadId=3605139",
    "variants": [
      {
        "zh": "紅色小熊貓",
        "ko": "붉은 레서판다",
        "rarity": "史詩"
      },
      {
        "zh": "奶油色小熊貓",
        "ko": "크림색 레서판다",
        "rarity": "菁英"
      },
      {
        "zh": "淺棕色小熊貓",
        "ko": "연갈색 레서판다",
        "rarity": "稀有"
      },
      {
        "zh": "棕色小熊貓",
        "ko": "갈색 레서판다",
        "rarity": "高級"
      }
    ],
    "notes": [
      "頂級寵物票券1張；50/100/150次寵物幸運提籃、200次寵物夥伴提籃。",
      "紅色小熊貓的朋友（稱號）：配戴智力+50／意志+50；持有攻擊力+20／防禦力+20／傷害減少+130；非固定同行能力。"
    ]
  },
  {
    "id": "pet-11",
    "ko": "스노우맨 라쿤",
    "zh": "雪人浣熊",
    "twDate": "2026-12-09",
    "twEndDate": "2026-12-30T05:59:00+08:00",
    "twNotice": "https://forum.nexon.com/mabinogimobiletw/7125?threadId=3594956",
    "priceMCash": 4900,
    "notes": [
      "台服冬季慶典特殊套組；4,900 M幣、每角色1次，含頂級寵物票券20、寵物票券20、未加工黃金原石30及寵物染色劑1。"
    ]
  }
];
  const now=Date.now();
  for (const {id,ko,...attrs} of updates) {
    const item=byId.get(id); if (!item || item.ko!==ko) throw new Error('TW mismatch: '+id);
    const notes=[...(item.notes||[]),...(attrs.notes||[])];
    Object.assign(item,attrs,{notes,twNameStatus:'official_tw',nameStatus:'official_tw',twReleased:true});
    if (item.lines?.length) item.lines[0]=item.zh;
    M.TW_RELEASED_IDS.add(id);
    if (now>=Date.parse(item.twDate+'T00:00:00+08:00') && now<Date.parse(item.twEndDate)) M.TW_CURRENT_IDS.add(id);
    else M.TW_CURRENT_IDS.delete(id);
  }
  for (const id of ['pass-5','lucky-12','lucky-13','lucky-22','pet-7']) { M.TW_CURRENT_IDS.delete(id); M.TW_RELEASED_IDS.add(id); }
  M.TW_STATUS_UPDATED='2026-12-16';
  M.TW_STATUS_SOURCES=[...(M.TW_STATUS_SOURCES||[]),{label:'台服 12/09 雪人浣熊',url:'https://forum.nexon.com/mabinogimobiletw/7125?threadId=3594956'},{label:'台服 12/16 幸運箱與寵物',url:'https://forum.nexon.com/mabinogimobiletw/7125?threadId=3605139'},{label:'台服 12/16 尋路者通行證',url:'https://forum.nexon.com/mabinogimobiletw/7125?threadId=3605141'}];
  // No guessed pet values: the existing details modal renders 詳細數值缺失 for each unresolved field.
  for (const item of additions.filter(x=>x.type==='pet')) for (const v of item.variants) {
    const family='unverified-20261217-'+item.id;
    M.PET_FAMILY_BY_KO[v.ko]=family;
    M.PET_SKILL_FAMILIES[family]={base:'資料缺失',baseEffect:'資料缺失',epic:'資料缺失',epicEffect:'資料缺失',legendEpic:'資料缺失',legendEpicEffect:'資料缺失'};
    M.PET_STATS[v.ko]=[];
  }
  // Generation 8 has final damage, not the previous generation's final defense.
  const legendTips=M.TIPS_CONTENT?.legend;
  if (legendTips) {
    const rotation=legendTips.find(x=>x[0]==='輪替與代數');
    if(rotation) rotation[1]+=' 第8代「星際貓」的4件套裝額外為最終傷害 +3%。';
    const effects=legendTips.find(x=>x[0]==='套裝效果');
    if(effects) effects[1]+='<div style="margin-top:7px">第8代：單件與3件效果同上，4件為攻擊力 +450、防禦力 +450、最終傷害 +3%。</div>';
  }
})();
