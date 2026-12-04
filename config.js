
const BRAND = 'Pokkuri-J-games';
const GAME_W = 360;
const GAME_H = 640;

const STORAGE_KEYS = {
  RANK: 'hg11',
  NAME: 'hg_nm',
  TOTAL: 'hg_total_pt',
  CHAR: 'hg_char_id'
};

// キャラデータ（将来2人目・3人目をここに足すだけで拡張可能）
const CHARS = [
  {
    id: 'happi',
    name: 'はっぴおじさん',
    desc: 'スタンダードモデル',
    unlockPt: 0,
    hasBeautyMode: false,
    stages: ['oji.jpg'],
    pain: 'oji_pain.jpg',
    panic: 'oji_panic.jpg',
    preview: 'oji.jpg',
        // 鼻穴を完全に避けて「唇の下〜アゴ・首のみ」にヒゲの発生位置を押し下げ
        // 鼻下はセーフのまま、顎先(あごの先端)から首元まで隙間なく生えるように調整
    zone: { 
      lipW: 0.17,      // 唇下〜アゴ全体の横幅
      lipY: 0.485,     // 鼻下を避けた安全な開始位置（0.485）はそのままキープ！
      lipH: 0.08,      // 【大幅拡大！】高さを 0.012 から 0.08 に広げて、顎先（あごの一番尖った先端）まで完全にカバー！
      jawRx: 0.23,     // アゴのフェイスライン（少し広めにしてアゴ周りを包み込む）
      jawRy: 0.085,    // 輪郭に沿う丸み
      jawY: 0.51,      // アゴのライン位置（0.51）で顎先をしっかり補強
      neckW: 0.21,     // 首元のヒゲエリア
      neckY: 0.56,     // 【引き上げ！】首の位置を 0.60 から 0.56 に少し上げて、アゴのすぐ下から隙間なく繋げたわ！
      neckH: 0.075     // 首元のカバー範囲
    }


  },
  {
    id: 'sailor',
    name: 'セーラー服おじさん',
    desc: '美少女化でスコア1.5倍！(ニキビで後退)',
    unlockPt: 5000,
    hasBeautyMode: true,
    beautyThresholds: [0, 250, 500, 1000],
    beautyBonusMul: 1.5,
    stages: ['sailor_1.jpg', 'sailor_2.jpg', 'sailor_3.jpg', 'sailor_4.jpg'],
    pain: 'sailor_pain.jpg',
    panic: 'sailor_panic.jpg',
    preview: 'sailor_2.jpg',
    // アゴ(41〜56%)と襟の内側の首(56〜64%)だけに生えるよう調整
    zone: { lipW: 0.20, lipY: 0.41, lipH: 0.03, jawRx: 0.24, jawRy: 0.115, jawY: 0.44, neckW: 0.22, neckY: 0.565, neckH: 0.08 }
  }
];


// アイテム定義（英語の勢いあるボイス付き）
const IT_DEF = {
  tw: { nm: 'ピンセット', say: 'TWEEZERS!', dur: 8, col: '#00c853', bad: 0 },
  rz: { nm: '髭剃り', say: 'RAZOR!', dur: 6, col: '#00b0ff', bad: 0 },
  sh: { nm: 'シェーバー', say: 'ELECTRIC SHAVER!', dur: 7, col: '#ff9100', bad: 0 },
  gr: { nm: '育毛剤', say: 'HAIR TONIC!', dur: 7, col: '#d50000', bad: 1 },
  sp: { nm: '発毛剤', say: 'GROWTH SERUM!', dur: 7, col: '#b71c1c', bad: 1 }
};

const SH_VIB = Array.from({ length: 60 }, () => [85, 15]).flat();
