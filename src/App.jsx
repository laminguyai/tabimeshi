import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Home,
  Layers,
  Utensils,
  MessageSquare,
  Calendar,
  Volume2,
  Flame,
  Bell,
  Check,
  X,
  ChevronRight,
  ChevronLeft,
  RotateCw,
  Star,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  Smartphone,
  Monitor,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import {
  COURSE_DAYS,
  quizModeForDay,
  quizModeForStage,
  stageForDay,
  stageForQuizMode,
  stageOptionLabel,
  stagePeriod,
} from './stage.js';
import { advanceCurriculum, streakAfterVisit } from './streak.js';
import { persistState } from './persist.js';
import { assertBackup } from './backup.js';
import { COMPREHENSION, comprehensionPercent as scoreComprehension } from './score.js';
import { mergeById } from './merge-by-id.js';


const BASE_KATAKANA = [
  {
    id: 'k01',
    stage: 1,
    category: 'drink',
    katakana: 'コーヒー',
    hiragana: 'こーひー',
    romaji: 'Kōhī',
    cantonese: 'Ko-hii',
    meaning: '咖啡 (Coffee)',
    mnemonic: '【コ】似方形咖啡杯口 ＋【ー】拉長音 ＋【ヒ】似茶匙柄',
    menuExample: 'ホットコーヒー ¥420 ／ アイスコーヒー ¥450',
    menuMeaning: '熱咖啡 ¥420 ／ 凍咖啡 ¥450'
  },
  {
    id: 'k02',
    stage: 1,
    category: 'menu',
    katakana: 'ライス',
    hiragana: 'らいす',
    romaji: 'Raisu',
    cantonese: 'Rai-su',
    meaning: '白飯 (Rice) — 小心同 アイス 混淆！',
    mnemonic: '【ラ】頂部一橫似蓋住飯碗 ＋【イ】＋【ス】似企身飯勺',
    menuExample: 'ライス（並）¥200 ／ ライス大盛り無料',
    menuMeaning: '白飯（普通份量）¥200 ／ 加大白飯免費'
  },
  {
    id: 'k03',
    stage: 1,
    category: 'drink',
    katakana: 'アイス',
    hiragana: 'あいす',
    romaji: 'Aisu',
    cantonese: 'Ai-su',
    meaning: '凍飲 / 雪糕 (Ice)',
    mnemonic: '【ア】開頭讀 Ai（Ice），記實「ア＝凍冰冰、ラ＝白飯」！',
    menuExample: 'アイスウーロン茶 ／ バニラアイス',
    menuMeaning: '凍烏龍茶 ／ 雲呢拿雪糕'
  },
  {
    id: 'k04',
    stage: 1,
    category: 'drink',
    katakana: 'テイクアウト',
    hiragana: 'ていくあうと',
    romaji: 'Teiku auto',
    cantonese: 'Tei-ku au-to',
    meaning: '外賣拎走 (Takeout)',
    mnemonic: '【テ】似 T 字頂 ＋ イク (iku) ＋ アウト (Out 外賣出門)',
    menuExample: 'テイクアウト OK（軽減税率 8%）',
    menuMeaning: '可外賣自取（外賣適用 8% 輕減稅率）'
  },
  {
    id: 'k05',
    stage: 1,
    category: 'menu',
    katakana: 'サイズ',
    hiragana: 'さいず',
    romaji: 'Saizu',
    cantonese: 'Sai-zu',
    meaning: '份量大小 / 尺碼 (Size)',
    mnemonic: '【サ】似草字頭 ＋【イ】＋【ズ】（ス加兩點濁音讀 zu）',
    menuExample: 'Sサイズ・Mサイズ・Lサイズ',
    menuMeaning: '細份・中份・大份（或細/中/大杯）'
  },
  {
    id: 'k06',
    stage: 1,
    category: 'menu',
    katakana: 'セット',
    hiragana: 'せっと',
    romaji: 'Setto',
    cantonese: 'Set-to',
    meaning: '套餐組合 (Set)',
    mnemonic: '【セ】同平假名「せ」極似 ＋ 細【ッ】促音停一拍 ＋【ト】',
    menuExample: 'Aセット（サラダ・スープ付き）¥1,280',
    menuMeaning: 'A套餐（附沙律及餐湯）¥1,280'
  },
  {
    id: 'k07',
    stage: 1,
    category: 'drink',
    katakana: 'レシート',
    hiragana: 'れしーと',
    romaji: 'Reshīto',
    cantonese: 'Re-shii-to',
    meaning: '收據 (Receipt)',
    mnemonic: '【レ】單剔向上 ＋【シ】（三點打直排讀 shi）＋【ー】＋【ト】',
    menuExample: 'レシートはご利用ですか？',
    menuMeaning: '收銀員問：請問要唔要收據？'
  },
  {
    id: 'k08',
    stage: 1,
    category: 'drink',
    katakana: 'コンビニ',
    hiragana: 'こんびに',
    romaji: 'Konbini',
    cantonese: 'Kon-bi-ni',
    meaning: '便利店 (Convenience Store)',
    mnemonic: '【コ】(ko) ＋【ン】(n 由下向上剔) ＋【ビ】(bi) ＋【ニ】(數字二讀 ni)',
    menuExample: '駅前のコンビニでチケット発券',
    menuMeaning: '喺車站前便利店列印門票'
  },
  {
    id: 'k09',
    stage: 2,
    category: 'menu',
    katakana: 'ラストオーダー',
    hiragana: 'らすとおーだー',
    romaji: 'Rasuto ōdā',
    cantonese: 'Ra-su-to oo-daa',
    meaning: '最後落單時間 (Last Order / L.O.)',
    mnemonic: 'ラスト (Last) ＋ オーダー (Order)，居酒屋截單必聽！',
    menuExample: '23:00 閉店（ラストオーダー 22:30）',
    menuMeaning: '23:00 關門（22:30 最後落單）'
  },
  {
    id: 'k10',
    stage: 2,
    category: 'menu',
    katakana: 'コース',
    hiragana: 'こーす',
    romaji: 'Kōsu',
    cantonese: 'Koo-su',
    meaning: '全套料理套餐 / 主廚套餐 (Course)',
    mnemonic: '【コ】餐盤 ＋【ー】長枱 ＋【ス】侍應彎腰一道道上菜',
    menuExample: '黒毛和牛焼肉コース（全9品）¥6,500',
    menuMeaning: '黑毛和牛燒肉全套套餐（共9道菜）¥6,500'
  },
  {
    id: 'k11',
    stage: 2,
    category: 'menu',
    katakana: 'アラカルト',
    hiragana: 'あらかると',
    romaji: 'Arakaruto',
    cantonese: 'A-ra-ka-ru-to',
    meaning: '單點散叫 (À la carte)',
    mnemonic: '網上訂位揀「席のみ予約（アラカルト）」即係淨訂位去到散叫！',
    menuExample: 'お席のみ予約（当日アラカルト注文）',
    menuMeaning: '只訂座位（當日睇餐牌自由單點）'
  },
  {
    id: 'k12',
    stage: 2,
    category: 'drink',
    katakana: 'ドリンクバー',
    hiragana: 'どりんくばー',
    romaji: 'Dorinku bā',
    cantonese: 'Do-rin-ku baa',
    meaning: '自助飲品吧任飲 (Drink Bar)',
    mnemonic: '【ド】(ト加兩點) ＋ リンク (rinku) ＋ バー (Bar 自助吧枱)',
    menuExample: 'セットドリンクバー ＋¥220',
    menuMeaning: '跟餐加配自助飲品吧任飲 ＋¥220'
  },
  {
    id: 'k13',
    stage: 2,
    category: 'travel',
    katakana: 'カウンター',
    hiragana: 'かうんたー',
    romaji: 'Kauntā',
    cantonese: 'Ka-un-taa',
    meaning: '吧枱座位 / 服務櫃枱 (Counter)',
    mnemonic: '【カ】(か少一點) ＋【ウ】＋【ン】＋【ター】長吧枱',
    menuExample: 'カウンター席 ／ 免税カウンター',
    menuMeaning: '吧枱座位（對住師傅） ／ 免稅辦理櫃枱'
  },
  {
    id: 'k14',
    stage: 3,
    category: 'travel',
    katakana: 'キャンセル',
    hiragana: 'きゃんせる',
    romaji: 'Kyanseru',
    cantonese: 'Kyan-se-ru',
    meaning: '取消預約 (Cancel)',
    mnemonic: '【キャ】(キ＋細ャ讀 kya) ＋【ン】＋【セル】，訂餐廳條款必睇！',
    menuExample: '当日キャンセル料 100%',
    menuMeaning: '當日取消預約收取 100% 取消費用'
  },
  {
    id: 'k15',
    stage: 1,
    category: 'anime',
    katakana: 'ガチャ',
    hiragana: 'がちゃ',
    romaji: 'Gacha',
    cantonese: 'Ga-cha',
    meaning: '扭蛋 / 遊戲抽卡 (Gacha)',
    mnemonic: '【ガ】(カ加兩點) ＋【チャ】(チ＋細ャ) 扭動轉盤聲！',
    menuExample: 'ガチャコーナー（両替機あり）',
    menuMeaning: '扭蛋專區（設有硬幣兌換機）'
  },
  {
    id: 'k16',
    stage: 3,
    category: 'anime',
    katakana: 'コラボ',
    hiragana: 'こらぼ',
    romaji: 'Korabo',
    cantonese: 'Ko-ra-bo',
    meaning: '動漫聯乘企劃 (Collaboration)',
    mnemonic: '【コ】(ko) ＋【ラ】(ra) ＋【ボ】(ホ加兩點讀 bo)，聖地巡禮必識！',
    menuExample: '期間限定コラボカフェ（事前予約制）',
    menuMeaning: '期間限定聯乘 Cafe（需事前網上預約）'
  }
];

const BASE_PHRASES = [
  {
    id: 'p01',
    stage: 2,
    category: 'booking',
    situation: '網上訂咗位（Tabelog / Google），去到餐廳門口報到',
    kanjiClue: '50%漢字線索：7時（しちじ）＋ 予約（預約）＋ 姓氏',
    lv1: {
      jp: '7時、予約の陳（チャン）です。',
      furi: 'しちじ、よやくの チャンです。',
      romaji: 'Shichiji, yoyaku no Chan desu.',
      meaning: '「7點、預約嘅陳氏。」（配埋手機確認電郵即通！）'
    },
    lv2: {
      jp: '7時に予約した陳（チャン）です。二人です。',
      furi: 'しちじに よやくした チャンです。ふたりです。',
      romaji: 'Shichiji ni yoyaku shita Chan desu. Futari desu.',
      meaning: '你好，我係預約咗 7 點嘅陳先生/小姐，一共兩位。'
    },
    tip: '店員通常會答：「お待ちしておりました。こちらへどうぞ」（久候了，請呢邊行）。'
  },
  {
    id: 'p02',
    stage: 1,
    category: 'booking',
    situation: '冇訂位 Walk-in，想問店員「兩個人」而家有冇位',
    kanjiClue: '50%漢字線索：二人（特殊讀音 ふたり，切記唔讀 ににん！）',
    lv1: {
      jp: '二人です。大丈夫ですか？',
      furi: 'ふたりです。だいじょうぶ ですか？',
      romaji: 'Futari desu. Daijōbu desu ka?',
      meaning: '「兩個人。OK 嗎？」（舉起兩隻手指店員秒明）'
    },
    lv2: {
      jp: '予約していませんが、二人入れますか？',
      furi: 'よやくして いませんが、ふたり はいれますか？',
      romaji: 'Yoyaku shite imasen ga, futari hairemasu ka?',
      meaning: '我冇預約，請問兩位而家入唔入到座？'
    },
    tip: '1個人讀「ひとり (Hitori)」，2個人讀「ふたり (Futari)」，3個人讀「さんにん (Sannin)」。'
  },
  {
    id: 'p03',
    stage: 2,
    category: 'booking',
    situation: '揀座位要求：想坐「禁煙餐枱位」或者表示「吧枱位都 OK」',
    kanjiClue: '50%線索：禁煙（きんえん）｜カウンター（吧枱）vs テーブル（餐枱）',
    lv1: {
      jp: '禁煙 ／ カウンター OKです。',
      furi: 'きんえん ／ かうんたー オーケーです。',
      romaji: 'Kin-en / Kauntā OK desu.',
      meaning: '「要禁煙區」／「吧枱位都 OK。」'
    },
    lv2: {
      jp: '禁煙のテーブル席をお願いします。カウンターでも大丈夫です。',
      furi: 'きんえんの てーぶるせきを おねがいします。かうんたーでも だいじょうぶです。',
      romaji: 'Kin-en no tēburu-seki wo onegaishimasu. Kauntā demo daijōbu desu.',
      meaning: '唔該想要禁煙餐枱位；如果滿咗坐吧枱都可以。'
    },
    tip: '人氣壽司／拉麵店講句「カウンターでも大丈夫です」往往可以快一倍入座！'
  },
  {
    id: 'p04',
    stage: 1,
    category: 'ordering',
    situation: '睇唔明複雜菜名，指住餐牌圖片萬能落單',
    kanjiClue: '萬能公式：これ（呢個）＋ ひとつ（1份）／ ふたつ（2份）',
    lv1: {
      jp: 'これをお願いします。',
      furi: 'これを おねがいします。',
      romaji: 'Kore wo onegaishimasu.',
      meaning: '「唔該我要呢個。」（手指餐牌最穩陣！）'
    },
    lv2: {
      jp: 'すみません、これとこれをひとつずつお願いします。',
      furi: 'すみません、これと これを ひとつずつ おねがいします。',
      romaji: 'Sumimasen, kore to kore wo hitotsu zutsu onegaishimasu.',
      meaning: '唔該，我要呢個同呢個各一份。'
    },
    tip: '嗌店員過嚟永遠第一句講：「すみません！(Sumimasen)」。'
  },
  {
    id: 'p05',
    stage: 2,
    category: 'ordering',
    situation: '選擇困難症，想問店員「呢間店有咩招牌推薦？」',
    kanjiClue: '餐牌高頻詞：おすすめ（推薦）＋ 人気（人氣 No.1）',
    lv1: {
      jp: 'おすすめは何ですか？',
      furi: 'おすすめは なんですか？',
      romaji: 'Osusume wa nan desu ka?',
      meaning: '「推薦係咩呀？」'
    },
    lv2: {
      jp: 'この店で一番人気のメニューは何ですか？',
      furi: 'このみせで いちばん にんきの めにゅーは なんですか？',
      romaji: 'Kono mise de ichiban ninki no menyū wa nan desu ka?',
      meaning: '請問呢間舖頭最受歡迎嘅招牌菜係邊款？'
    },
    tip: '餐牌上見到「当店おすすめ」或者「名物（めいぶつ）」跟住嗌實冇死！'
  },
  {
    id: 'p06',
    stage: 2,
    category: 'ordering',
    situation: '客製化要求：走蔥、走 Wasabi、凍飲少冰或去冰',
    kanjiClue: '黃金公式：【食材】＋ 抜き（走/唔要）｜少なめ（少啲）',
    lv1: {
      jp: 'ネギ抜き ／ 氷少なめ',
      furi: 'ねぎぬき ／ こおり すくなめ',
      romaji: 'Negi-nuki / Kōri sukuname',
      meaning: '「走蔥」／「少冰」'
    },
    lv2: {
      jp: 'すみません、ネギ抜きで、氷は少なめでお願いします。',
      furi: 'すみません、ねぎぬきで、こおりは すくなめで おねがいします。',
      romaji: 'Sumimasen, negi-nuki de, kōri wa sukuname de onegaishimasu.',
      meaning: '唔該，請幫我走蔥，另外飲品少冰。'
    },
    tip: '壽司走芥末講「ワサビ抜き (Wasabi-nuki)」，完全去冰講「氷なし (Kōri-nashi)」。'
  },
  {
    id: 'p07',
    stage: 3,
    category: 'ordering',
    situation: '食緊中途想「添水／添飯」或者「加單（追加點菜）」',
    kanjiClue: '50%線索：おかわり（添飲添食）＋ 追加（ついか＝加單）',
    lv1: {
      jp: 'お水おかわり ／ 追加いいですか？',
      furi: 'おみず おかわり ／ ついか いいですか？',
      romaji: 'Omizu okawari / Tsuika ii desu ka?',
      meaning: '「添杯水」／「可以加單嗎？」'
    },
    lv2: {
      jp: 'すみません、お水のおかわりと、これをひとつ追加でお願いします。',
      furi: 'すみません、おみずの おかわりと、これを ひとつ ついかで おねがいします。',
      romaji: 'Sumimasen, omizu no okawari to, kore wo hitotsu tsuika de onegaishimasu.',
      meaning: '唔好意思，我想添一杯水，同埋加單要多一份呢個。'
    },
    tip: '定食店見到「ご飯おかわり無料」即係白飯免費任添！'
  },
  {
    id: 'p08',
    stage: 1,
    category: 'bill',
    situation: '食飽叫店員埋單，並確認可唔可以碌信用卡',
    kanjiClue: '50%線索：お会計（埋單結帳）＋ カード（信用卡）',
    lv1: {
      jp: 'お会計 ／ カードで。',
      furi: 'おかいけい ／ かーどで。',
      romaji: 'Okaikei / Kādo de.',
      meaning: '「埋單」／「用卡俾。」'
    },
    lv2: {
      jp: 'お会計をお願いします。クレジットカードで払えますか？',
      furi: 'おかいけいを おねがいします。くれじっとかーどで はらえますか？',
      romaji: 'Okaikei wo onegaishimasu. Kurejitto kādo de haraemasu ka?',
      meaning: '唔該埋單。請問可以用信用卡俾錢嗎？'
    },
    tip: '如果門口貼住「現金のみ (Genkin nomi)」，代表只收現金，記得先準備 Yen！'
  },
  {
    id: 'p09',
    stage: 2,
    category: 'bill',
    situation: '同朋友食飯想問可唔可以「分開埋單」，或者「一齊俾」',
    kanjiClue: '50%線索：別々（分開各自計）vs 一緒（一齊計）',
    lv1: {
      jp: '別々でお願いします。',
      furi: 'べつべつで おねがいします。',
      romaji: 'Betsubetsu de onegaishimasu.',
      meaning: '「唔該分開計。」'
    },
    lv2: {
      jp: 'すみません、お会計は別々でも大丈夫ですか？',
      furi: 'すみません、おかいけいは べつべつでも だいじょうぶですか？',
      romaji: 'Sumimasen, okaikei wa betsubetsu demo daijōbu desu ka?',
      meaning: '唔好意思，請問埋單可唔可以分開計呢？'
    },
    tip: '部分日本晚市居酒屋繁忙時唔設分單（個別会計不可），一齊俾就講「一緒（いっしょ）で」。'
  },
  {
    id: 'p10',
    stage: 1,
    category: 'anime',
    situation: '【動漫轉換 1】《鬼滅》煉獄大叫「うまい！(好食)」➔ 餐廳得體讚美',
    animeRaw: '動漫原句：うまい！！（Umai!!）',
    kanjiClue: '語感升級：うまい（粗豪口語）➔ おいしいです（男女通用禮貌體）',
    lv1: {
      jp: 'すごくおいしいです！',
      furi: 'すごく おいしいです！',
      romaji: 'Sugoku oishii desu!',
      meaning: '「超級好食呀！」'
    },
    lv2: {
      jp: 'とてもおいしかったです。ごちそうさまでした！',
      furi: 'とても おいしかったです。ごちそうさまでした！',
      romaji: 'Totemo oishikatta desu. Gochisōsama deshita!',
      meaning: '剛才真係非常好食，多謝款待！（離開時同師傅講，對方會超開心）'
    },
    tip: '自己同熟朋友細聲講「うまい」OK，但對店員用「おいしいです」自然又有教養！'
  },
  {
    id: 'p11',
    stage: 1,
    category: 'anime',
    situation: '【動漫轉換 2】主角買嘢講「これくれ！(俾呢個我)」➔ 購物點餐禮貌句',
    animeRaw: '動漫原句：おい、これくれ！（Oi, kore kure!）',
    kanjiClue: '語感升級：くれ（命令語氣）➔ をお願いします（萬能拜託句）',
    lv1: {
      jp: 'これをお願いします。',
      furi: 'これを おねがいします。',
      romaji: 'Kore wo onegaishimasu.',
      meaning: '「唔該我要呢個。」'
    },
    lv2: {
      jp: 'すみません、これの新しいものをいただけますか？',
      furi: 'すみません、これの あたらしいものを いただけますか？',
      romaji: 'Sumimasen, kore no atarashii mono wo itadakemasu ka?',
      meaning: '唔該，請問呢件貨有冇新存貨可以拎俾我？（秋葉原買周邊必用！）'
    },
    tip: '喺日本餐廳、藥妝店、便利店，一句「これをお願いします」已經打遍天下無敵手。'
  },
  {
    id: 'p12',
    stage: 1,
    category: 'anime',
    situation: '【動漫轉換 3】熱血番成日問「どこだ？！(喺邊呀)」➔ 問洗手間／問月台',
    animeRaw: '動漫原句：トイレはどこだ？（Toire wa doko da?）',
    kanjiClue: '語感升級：どこだ？（質問語氣）➔ ～はどこですか？（禮貌問路公式）',
    lv1: {
      jp: 'トイレはどこですか？',
      furi: 'といれは どこですか？',
      romaji: 'Toire wa doko desu ka?',
      meaning: '「請問洗手間喺邊度？」'
    },
    lv2: {
      jp: 'すみません、お手洗いはどちらですか？',
      furi: 'すみません、おてあらいは どちらですか？',
      romaji: 'Sumimasen, otearai wa dochira desu ka?',
      meaning: '唔好意思，請問洗手間喺邊個方向？（餐廳內講「お手洗い」更斯文）'
    },
    tip: '前面換任何名詞都通：「JRの改札（入閘口）はどこですか？」、「免税カウンターはどこですか？」。'
  }
];

const BASE_QUIZZES = [
  {
    id: 'q01',
    stage: 1,
    type: 'machine',
    boardTitle: 'らーめん一龍 ・ 食券機（タッチパネル）',
    boardRows: [
      { tag: 'A1', title: '特製豚骨ラーメン（並）', price: '¥980' },
      { tag: 'A2', title: '特製豚骨ラーメン（大盛り）', price: '¥1,130' },
      { tag: 'B1', title: 'ライス', price: '¥180' },
      { tag: 'B2', title: 'バニラアイス', price: '¥250' }
    ],
    clue: '50%漢字＋片假名線索：【並】(普通) vs 【大盛り】(加大) ｜【ライス】(Rice) vs 【アイス】(Ice)',
    question: '你想嗌一碗「普通份量豚骨拉麵」加一碗「白飯」（唔要雪糕），應該撳邊兩個掣？',
    options: [
      { id: 'A', text: 'A1 ＋ B1（並 ＋ ライス）', isCorrect: true },
      { id: 'B', text: 'A1 ＋ B2（並 ＋ バニラアイス）', isCorrect: false },
      { id: 'C', text: 'A2 ＋ B1（大盛り ＋ ライス）', isCorrect: false }
    ],
    explanation: '正確！「並（なみ）」係普通份量，「ライス (Raisu)」先係白飯；B2「バニラアイス」係雲呢拿雪糕，係最常見嘅片假名陷阱！'
  },
  {
    id: 'q02',
    stage: 1,
    type: 'roleplay',
    staffRole: '燒肉店接待店員',
    staffJp: 'いらっしゃいませ！何名様（なんめいさま）ですか？',
    clue: '50%漢字線索：【何名様】＝ 幾多位客人？',
    question: '你同朋友「兩個人」一齊去食，應該點樣開口答店員？',
    options: [
      { id: 'A', text: '二人（ふたり）です。', furi: 'ふたりです。', isCorrect: true },
      { id: 'B', text: 'ににん（二人）です。', furi: 'ににん です。', isCorrect: false },
      { id: 'C', text: 'ふたつ（二つ）お願いします。', furi: 'ふたつ おねがいします。', isCorrect: false }
    ],
    explanation: '記實日本餐廳入門口第一關：1個人讀「ひとり (Hitori)」，2個人係特殊讀音「ふたり (Futari)」，絕對唔讀 ににん！'
  },
  {
    id: 'q03',
    stage: 1,
    type: 'roleplay',
    staffRole: '咖啡店收銀員',
    staffJp: '店内（てんない）でお召し上がりですか？テイクアウトですか？',
    clue: '50%漢字＋片假名線索：【店内】(店內堂食) vs 【テイクアウト】(Takeout 外賣)',
    question: '你想買杯凍咖啡「拎走邊行邊飲（外賣）」，應該點答？',
    options: [
      { id: 'A', text: 'テイクアウトでお願いします。', furi: 'ていくあうとで おねがいします。', isCorrect: true },
      { id: 'B', text: '店内（てんない）でお願いします。', furi: 'てんないで おねがいします。', isCorrect: false },
      { id: 'C', text: 'レシートは大丈夫です。', furi: 'れしーとは だいじょうぶです。', isCorrect: false }
    ],
    explanation: '因為日本堂食（10%稅）同外賣（8%稅）價錢唔同，買飲品/快餐店員必問呢句！答「テイクアウトで」即通。'
  },
  {
    id: 'q04',
    stage: 2,
    type: 'roleplay',
    staffRole: '人氣壽司店店員',
    staffJp: 'ご予約はございますか？ただいまテーブル席が満席で、カウンター席でもよろしいですか？',
    clue: '50%漢字＋片假名線索：【予約】｜【テーブル満席】(餐枱滿座)｜【カウンター席】(吧枱位)',
    question: '你冇訂位，而且覺得「坐吧枱位完全冇問題」，點答最順暢？',
    options: [
      { id: 'A', text: '予約していません。カウンター席で大丈夫です。', furi: 'よやくして いません。かうんたーせきで だいじょうぶです。', isCorrect: true },
      { id: 'B', text: '予約をキャンセルしたいです。', furi: 'よやくを きゃんせるしたいです。', isCorrect: false },
      { id: 'C', text: '別々でお会計お願いします。', furi: 'べつべつで おかいけい おねがいします。', isCorrect: false }
    ],
    explanation: '就算店員講得好快，只要捉住「予約」「満席」「カウンター」三個核心詞，已經聽明超過 60%！答「カウンター席で大丈夫です」即刻入得座。'
  },
  {
    id: 'q05',
    stage: 2,
    type: 'machine',
    boardTitle: '洋食レストラン ・ タッチパネル注文画面',
    boardRows: [
      { tag: 'M1', title: '和牛ハンバーグ定食（ライス大盛り）', price: '¥1,380' },
      { tag: 'M2', title: '和牛ハンバーグ定食（ライス並）＋ ドリンクバーセット', price: '¥1,520' },
      { tag: 'M3', title: '和牛ハンバーグ単品 ＋ アルコール飲み放題', price: '¥2,480' },
      { tag: 'M4', title: '【テイクアウト専用】ハンバーグ弁当（店内飲食不可）', price: '¥1,180' }
    ],
    clue: '50%線索：【並】(普通飯) ＋ 【ドリンクバー】(自助飲品吧) vs 【飲み放題】(任飲) / 【店内不可】',
    question: '你想堂食嗌「普通白飯嘅和牛漢堡扒定食，連自助軟性飲品吧任飲」，應該揀邊項？',
    options: [
      { id: 'A', text: 'M2：和牛ハンバーグ定食（ライス並）＋ ドリンクバーセット', isCorrect: true },
      { id: 'B', text: 'M3：和牛ハンバーグ単品 ＋ アルコール飲み放題', isCorrect: false },
      { id: 'C', text: 'M4：【テイクアウト専用】ハンバーグ弁当', isCorrect: false }
    ],
    explanation: 'M2 齊晒「ライス並（普通飯）」同「ドリンクバーセット（自助飲品吧套餐）」；M3 係酒精任飲唔包飯，M4 只限外賣唔可以堂食。'
  },
  {
    id: 'q06',
    stage: 2,
    type: 'roleplay',
    staffRole: '拉麵店店員',
    staffJp: 'ご注文はお決まりですか？苦手な食材などはございますか？',
    clue: '50%漢字線索：【注文】(落單) ＋ 【苦手 / 食材】(唔食得嘅配料)',
    question: '你想指住餐牌嗌呢碗麵，並要求「走蔥」同埋一杯「少冰凍烏龍茶」，點講最好？',
    options: [
      { id: 'A', text: 'これをネギ抜きで。あとアイスウーロン茶を氷少なめでお願いします。', furi: 'これを ねぎぬきで。あと あいすうーろんちゃを こおりすくなめで おねがいします。', isCorrect: true },
      { id: 'B', text: 'ネギ大盛りと、ホットコーヒーをください。', furi: 'ねぎおおもりと、ほっとこーひーをください。', isCorrect: false },
      { id: 'C', text: 'おい、これくれ！トイレはどこだ？', furi: 'おい、これくれ！といれはどこだ？', isCorrect: false }
    ],
    explanation: '「ネギ抜き（走蔥）」＋「氷少なめ（少冰）」係香港人去日本餐廳最實用嘅兩組客製化短詞！'
  },
  {
    id: 'q07',
    stage: 2,
    type: 'machine',
    boardTitle: '炭火焼鳥 とり吉 ・ 入店ご案内プレート',
    boardRows: [
      { tag: '規則 1', title: 'お席は2時間制（ラストオーダー 30分前）', price: 'ワンドリンク制' },
      { tag: '規則 2', title: 'お通し代（テーブルチャージ）¥350 ／ 現金のみ', price: '個別会計不可' }
    ],
    clue: '50%線索：【ラストオーダー】｜【お通し代 / チャージ】(前菜座位費)｜【現金のみ】｜【個別会計不可】',
    question: '入呢間串燒居酒屋之前見到呢塊牌，以下邊項理解係【正確】嘅？',
    options: [
      { id: 'A', text: '限時2小時、每人最少嗌一杯飲品、收 ¥350 前菜座位費、只收現金且不設分單', isCorrect: true },
      { id: 'B', text: '全店飲品免費任飲，可用信用卡分開埋單，免收座位費', isCorrect: false },
      { id: 'C', text: '只做外賣串燒，30分鐘後關門', isCorrect: false }
    ],
    explanation: '日本居酒屋常見「お通し（前菜小食座位費）」並非亂收錢！另外睇明「現金のみ（只收現金）」同「個別会計不可（不可分單）」就唔會埋單時失預算。'
  },
  {
    id: 'q08',
    stage: 3,
    type: 'roleplay',
    staffRole: '京都燒肉名店接待員',
    staffJp: 'こんばんは。本日19時よりご予約のお客様でしょうか？お名前をお伺いしてもよろしいですか？',
    clue: '50%漢字線索：【本日 19時】＋【予約】＋【お名前】(請問預約大名？)',
    question: '你係上網預約咗 7 點（19:00）兩位嘅陳先生/小姐（Chan），應該點報到？',
    options: [
      { id: 'A', text: 'はい、7時に予約した陳（チャン）です。二人です。', furi: 'はい、しちじに よやくした チャンです。ふたりです。', isCorrect: true },
      { id: 'B', text: '予約していません。テイクアウトでお願いします。', furi: 'よやくしていません。ていくあうとで おねがいします。', isCorrect: false },
      { id: 'C', text: 'おすすめは何ですか？お会計お願いします。', furi: 'おすすめはなんですか？おかいけいおねがいします。', isCorrect: false }
    ],
    explanation: '即使店員用咗高級敬語「お伺いしてもよろしいですか」，只要認得「19時・予約・名前」三個漢字關鍵詞，就能準確報上「7時に予約した陳です」！'
  },
  {
    id: 'q09',
    stage: 3,
    type: 'machine',
    boardTitle: 'ネット予約プラン選択（Tabelog 予約画面）',
    boardRows: [
      { tag: 'Plan A', title: '【お席のみ予約】当日アラカルト注文', price: '当日キャンセル料 ¥2,000/人' },
      { tag: 'Plan B', title: '【特選和牛コース】全10品＋飲み放題付き', price: '¥8,000 / 人' },
      { tag: 'Plan C', title: '【ランチ限定】焼肉セット（11:30〜14:00のみ）', price: '¥2,200 / 人' }
    ],
    clue: '50%線索：【席のみ】(只訂位) ＋【アラカルト】(單點) vs 【コース】(套餐) ＋【キャンセル料】(取消費)',
    question: '你想訂「晚餐時段」但唔想食固定套餐，想坐低睇餐牌自由單點，應該揀邊個方案？',
    options: [
      { id: 'A', text: 'Plan A：【お席のみ予約】当日アラカルト注文（留意當日取消每人收 ¥2,000）', isCorrect: true },
      { id: 'B', text: 'Plan B：【特選和牛コース】全10品＋飲み放題', isCorrect: false },
      { id: 'C', text: 'Plan C：【ランチ限定】焼肉セット', isCorrect: false }
    ],
    explanation: '喺日本訂餐廳必識：「お席のみ予約（アラカルト）」代表淨留位、去到自由散叫！記得留意埋「キャンセル料（取消費）」條款。'
  },
  {
    id: 'q10',
    stage: 3,
    type: 'roleplay',
    staffRole: '居酒屋店員（夜晚 10:00）',
    staffJp: '恐れ入ります、ただいまフードのラストオーダーのお時間です。追加（ついか）のご注文はございますか？',
    clue: '50%漢字＋片假名線索：【フード】(Food 食物) ＋【ラストオーダー】(最後落單) ＋【追加注文】(加單)',
    question: '店員通知食物截單，你想「指住餐牌加多一份唐揚炸雞」，其他冇嘢再加，點答最得體？',
    options: [
      { id: 'A', text: 'すみません、これをひとつ追加でお願いします。他は大丈夫です。', furi: 'すみません、これをひとつ ついかで おねがいします。ほかは だいじょうぶです。', isCorrect: true },
      { id: 'B', text: 'まだ決まっていないので、キャンセルお願いします。', furi: 'まだきまっていないので、きゃんせるおねがいします。', isCorrect: false },
      { id: 'C', text: 'うまい！おかわりくれ！', furi: 'うまい！おかわりくれ！', isCorrect: false }
    ],
    explanation: '「これをひとつ追加でお願いします（唔該加單一份呢個）」配埋「他は大丈夫です（其他唔使喇）」，已經係地道旅遊達人級應對！'
  }
];

const CLOUD_SEASONAL_PACK = {
  katakana: [
    {
      id: 'k_cloud_1',
      stage: 2,
      category: 'menu',
      katakana: 'ハイボール',
      hiragana: 'はいぼーる',
      romaji: 'Haibōru',
      cantonese: 'Hai-boo-ru',
      meaning: '威士忌梳打 (Highball) [雲端同步]',
      mnemonic: '【ハ】似八字舉杯 ＋【イ】＋【ボール】(Ball 氣泡升起)，居酒屋國民飲品！',
      menuExample: '角ハイボール ¥480（メガサイズ ¥780）',
      menuMeaning: '角瓶 Highball ¥480（特大杯 ¥780）'
    },
    {
      id: 'k_cloud_2',
      stage: 2,
      category: 'menu',
      katakana: 'パフェ',
      hiragana: 'ぱふぇ',
      romaji: 'Pafe',
      cantonese: 'Pa-fe',
      meaning: '芭菲雪糕杯 (Parfait) [雲端同步]',
      mnemonic: '【パ】(ハ右上加圈讀 pa) ＋【フ】＋ 細【ェ】＝ 日本宵夜甜品「夜パフェ」！',
      menuExample: '季節限定 いちごパフェ ¥1,480',
      menuMeaning: '季節限定士多啤梨芭菲 ¥1,480'
    }
  ],
  phrases: [
    {
      id: 'p_cloud_1',
      stage: 2,
      category: 'ordering',
      situation: '[雲端季節限定] 食燒肉／壽喜燒想問店員「呢塊肉點樣燒／食最好？」',
      kanjiClue: '50%漢字線索：食べ方（食法）＋ 教える（教導）',
      lv1: {
        jp: 'おすすめの食べ方は？',
        furi: 'おすすめの たべかたは？',
        romaji: 'Osusume no tabekata wa?',
        meaning: '「推薦嘅食法係點呀？」'
      },
      lv2: {
        jp: 'すみません、おいしい焼き方・食べ方を教えていただけますか？',
        furi: 'すみません、おいしい やきかた・たべかたを おしえて いただけますか？',
        romaji: 'Sumimasen, oishii yakikata / tabekata wo oshiete itadakemasu ka?',
        meaning: '唔好意思，請問可以教我點樣燒／點樣配搭最好食嗎？'
      },
      tip: '高級燒肉店店員聽到呢句通常會好熱情幫你親手燒第一塊和牛！'
    }
  ]
};

const ROADMAP_PHASES = [
  {
    stage: 1,
    period: stagePeriod(1),
    title: '第一階段：餐牌片假名破冰 ＆ Lv.1 單字急救',
    target: '實景解讀 20% ➔ 35%',
    desc: '利用你本身識平假名同繁體漢字嘅優勢，先攻克最易混淆嘅餐牌／便利店片假名，並用 1–2 個關鍵詞開口報人數同指餐牌落單。',
    bullets: [
      '破冰高頻片假名：コーヒー、ライス vs アイス、テイクアウト、セット、サイズ',
      '入座人數特殊讀音（ひとり、ふたり）與萬能點菜句（これをお願いします）',
      '動漫口語禮貌化（うまい！➔ おいしいです、これくれ！➔ これをお願いします）'
    ]
  },
  {
    stage: 2,
    period: stagePeriod(2),
    title: '第二階段：餐廳訂位落單・客製化 ＆ Lv.2 萬能單句',
    target: '實景解讀 35% ➔ 48%',
    desc: '由單字升級到完整禮貌單句，無論網上訂位報到、揀吧枱／禁煙席、問招牌推薦、要求走蔥少冰或分單埋單都輕鬆應付。',
    bullets: [
      '掌握居酒屋與預約詞彙：ラストオーダー、コース、アラカルト、カウンター',
      '自由配搭客製化公式：【食材】＋抜き（走蔥/走芥末）、氷少なめ（少冰）',
      '聽明店員核心提問（店内／テイクアウト、満席、お通し代）'
    ]
  },
  {
    stage: 3,
    period: stagePeriod(3),
    title: '第三階段：名店預約條款・聖地巡禮 ＆ 50%+ 實景通關',
    target: '實景解讀 48% ➔ 60%+',
    desc: '綜合「50%漢字線索＋片假名外來語＋萬能禮貌單句」，無懼 Tabelog 預約細則、Last Order 加單及動漫聯乘活動告示，自信去日本自由行。',
    bullets: [
      '睇明預約網細則：お席のみ予約（淨訂位單點）與当日キャンセル料（當日取消費）',
      '流暢處理 19:00 預約報到、截單前追加注文（加單）及免稅查詢',
      '穩定達成 50%+ 日本餐牌、食券機及街頭指示牌解讀目標！'
    ]
  }
];


const STORAGE_KEY = 'tabimeshi_app_v1';

const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
};

const INITIAL_STATE = {
  currentDay: 1,
  streak: 1,
  lastVisitDate: getTodayStr(),
  katakanaStatus: {},
  masteredPhrases: [],
  starredPhrases: ['p01', 'p02', 'p06'],
  quizStats: { total: 0, correct: 0 },
  mistakeIds: [],
  dailyProgress: {
    date: getTodayStr(),
    kataReviewed: 0,
    phrasePracticed: 0,
    quizAnswered: 0,
    bannerDismissed: false
  },
  settings: {
    showFurigana: true,
    showRomaji: true,
    slowAudio: false,
    reminderEnabled: true,
    reminderTime: '21:00',
    persona: 'anime',
    liveUrl: ''
  },
  customItems: {
    katakana: [],
    phrases: []
  }
};

const loadAppState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    const today = getTodayStr();
    const storedDaily = parsed.dailyProgress || { ...INITIAL_STATE.dailyProgress, date: today };
    const streak = streakAfterVisit(parsed.streak, storedDaily.date, today);
    const dailyProgress =
      storedDaily.date === today
        ? storedDaily
        : {
            date: today,
            kataReviewed: 0,
            phrasePracticed: 0,
            quizAnswered: 0,
            bannerDismissed: false,
          };

    return {
      ...INITIAL_STATE,
      ...parsed,
      streak,
      lastVisitDate: today,
      dailyProgress,
      settings: { ...INITIAL_STATE.settings, ...(parsed.settings || {}) },
      customItems: { ...INITIAL_STATE.customItems, ...(parsed.customItems || {}) }
    };
  } catch {
    return INITIAL_STATE;
  }
};

const STONE_TAG =
  'inline-flex items-center gap-1 text-[11px] font-semibold bg-[#F5F5F4] text-[#292524] border border-[#E7E5E4] px-2.5 py-0.5 rounded-md';
const CHARCOAL_TAG =
  'inline-flex items-center gap-1 text-[11px] font-semibold bg-[#292524] text-white px-2.5 py-0.5 rounded-md';
const VERMILION_TAG =
  'inline-flex items-center gap-1 text-[11px] font-semibold bg-[#FFF7ED] text-[#C2410C] border border-[#E6E4DD] px-2.5 py-0.5 rounded-md';


export default function App() {
  const [state, setState] = useState(loadAppState);
  const [activeTab, setActiveTab] = useState('home');
  const [viewportMode, setViewportMode] = useState('desktop');

  const [speakingKey, setSpeakingKey] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const [kataFilter, setKataFilter] = useState('all');
  const [kataIdx, setKataIdx] = useState(0);
  const [kataExpanded, setKataExpanded] = useState(false);
  const [kataCompleted, setKataCompleted] = useState(false);

  const [phraseFilter, setPhraseFilter] = useState('booking');

  const [quizMode, setQuizMode] = useState('lv1');
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedOptionId, setPickedOptionId] = useState(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizRoundStats, setQuizRoundStats] = useState({ answered: 0, correct: 0 });

  const [dailySession, setDailySession] = useState(null);

  const [confirmReset, setConfirmReset] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    persistState(localStorage, STORAGE_KEY, state);
  }, [state]);

  const showNotice = useCallback((title, detail = '') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ title, detail });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const allKatakana = useMemo(
    () => mergeById(BASE_KATAKANA, state.customItems.katakana),
    [state.customItems.katakana]
  );

  const allPhrases = useMemo(
    () => mergeById(BASE_PHRASES, state.customItems.phrases),
    [state.customItems.phrases]
  );

  const playJapanese = useCallback(
    (rawText, key) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        showNotice('此環境暫不支援語音播放', rawText);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const cleanText = rawText.replace(/（[^）]*）/g, '').replace(/\[[^\]]*\]/g, '').trim();
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = 'ja-JP';
        utter.rate = state.settings.slowAudio ? 0.8 : 1.0;

        const voices = window.speechSynthesis.getVoices();
        const jpVoice =
          voices.find((v) => v.lang === 'ja-JP' && v.name.includes('Kyoko')) ||
          voices.find((v) => v.lang === 'ja-JP' && v.name.includes('Google')) ||
          voices.find((v) => v.lang.startsWith('ja'));
        if (jpVoice) utter.voice = jpVoice;

        setSpeakingKey(key);
        utter.onend = () => setSpeakingKey(null);
        utter.onerror = () => setSpeakingKey(null);
        window.speechSynthesis.speak(utter);
      } catch {
        setSpeakingKey(null);
      }
    },
    [state.settings.slowAudio, showNotice]
  );

  const currentStage = stageForDay(state.currentDay);
  const currentPhase = ROADMAP_PHASES[currentStage - 1];

  const masteredKataCount = useMemo(
    () => Object.values(state.katakanaStatus).filter((v) => v === 'easy').length,
    [state.katakanaStatus]
  );

  const comprehensionPercent = useMemo(
    () =>
      scoreComprehension({
        katakanaStatus: state.katakanaStatus,
        katakanaCount: allKatakana.length,
        masteredCount: state.masteredPhrases.length,
        phraseCount: allPhrases.length,
        quizCorrect: state.quizStats.correct,
        quizTotal: state.quizStats.total,
      }),
    [state.katakanaStatus, state.masteredPhrases, state.quizStats, allKatakana.length, allPhrases.length]
  );

  const missions = useMemo(() => {
    const dp = state.dailyProgress;
    const m1 = dp.kataReviewed >= 3;
    const m2 = dp.phrasePracticed >= 2;
    const m3 = dp.quizAnswered >= 1;
    return { m1, m2, m3, allDone: m1 && m2 && m3 };
  }, [state.dailyProgress]);

  const updateSetting = (key, value) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, [key]: value }
    }));
  };

  const handleAdvanceDay = () => {
    const next = advanceCurriculum(state);
    if (next.currentDay === state.currentDay) return;
    setQuizMode(quizModeForDay(next.currentDay));
    showNotice(
      `已完成修行！推進至 Day ${next.currentDay} / ${COURSE_DAYS}`,
      '今日任務清單已更新，難度隨階段加深'
    );
    setState((prev) => {
      const stepped = advanceCurriculum(prev);
      return {
        ...prev,
        currentDay: stepped.currentDay,
        streak: stepped.streak,
        dailyProgress: stepped.dailyProgress,
      };
    });
  };

  const handleRateKatakana = (cardId, level, listLen) => {
    setState((prev) => ({
      ...prev,
      katakanaStatus: { ...prev.katakanaStatus, [cardId]: level },
      dailyProgress: {
        ...prev.dailyProgress,
        kataReviewed: prev.dailyProgress.kataReviewed + 1
      }
    }));
    setKataExpanded(false);
    if (safeKataIdx + 1 >= listLen) {
      setKataCompleted(true);
    } else {
      setKataIdx(safeKataIdx + 1);
    }
  };

  const toggleStarPhrase = (id) => {
    setState((prev) => {
      const has = prev.starredPhrases.includes(id);
      return {
        ...prev,
        starredPhrases: has
          ? prev.starredPhrases.filter((x) => x !== id)
          : [...prev.starredPhrases, id]
      };
    });
  };

  const toggleMasterPhrase = (id) => {
    setState((prev) => {
      const has = prev.masteredPhrases.includes(id);
      return {
        ...prev,
        masteredPhrases: has
          ? prev.masteredPhrases.filter((x) => x !== id)
          : [...prev.masteredPhrases, id],
        dailyProgress: {
          ...prev.dailyProgress,
          phrasePracticed: has
            ? prev.dailyProgress.phrasePracticed
            : prev.dailyProgress.phrasePracticed + 1
        }
      };
    });
  };

  const handleAnswerQuiz = (question, option) => {
    if (pickedOptionId) return;
    setPickedOptionId(option.id);
    setQuizRoundStats((prev) => ({
      answered: prev.answered + 1,
      correct: prev.correct + (option.isCorrect ? 1 : 0)
    }));
    if (option.isCorrect && state.mistakeIds.includes(question.id)) {
      setTimeout(() => showNotice('已從錯題簿移除！', '你已成功掌握呢條日本實景題'), 200);
    }

    setState((prev) => {
      const wasMistake = prev.mistakeIds.includes(question.id);
      let nextMistakes = prev.mistakeIds;
      if (!option.isCorrect && !wasMistake) {
        nextMistakes = [...prev.mistakeIds, question.id];
      } else if (option.isCorrect && wasMistake) {
        nextMistakes = prev.mistakeIds.filter((id) => id !== question.id);
      }

      return {
        ...prev,
        quizStats: {
          total: prev.quizStats.total + 1,
          correct: prev.quizStats.correct + (option.isCorrect ? 1 : 0)
        },
        mistakeIds: nextMistakes,
        dailyProgress: {
          ...prev.dailyProgress,
          quizAnswered: prev.dailyProgress.quizAnswered + 1
        }
      };
    });
  };

  const startDailySession = (forceFull = false) => {
    const dp = state.dailyProgress;
    const kataNeed = forceFull ? 3 : Math.max(0, 3 - dp.kataReviewed);
    const phraseNeed = forceFull ? 2 : Math.max(0, 2 - dp.phrasePracticed);
    const quizNeed = forceFull ? 1 : Math.max(0, 1 - dp.quizAnswered);

    const kataRanked = [...allKatakana].sort((a, b) => {
      const rank = (item) => {
        const st = state.katakanaStatus[item.id];
        if (!st) return 0;
        if (st === 'hard') return 1;
        if (st === 'good') return 2;
        return 3;
      };
      return rank(a) - rank(b);
    });
    const pickedKata = kataRanked.slice(0, kataNeed).map((item) => ({ kind: 'katakana', item }));

    const phraseRanked = [...allPhrases].sort((a, b) => {
      const aDone = state.masteredPhrases.includes(a.id) ? 1 : 0;
      const bDone = state.masteredPhrases.includes(b.id) ? 1 : 0;
      return aDone - bDone;
    });
    const pickedPhrases = phraseRanked.slice(0, phraseNeed).map((item) => ({ kind: 'phrase', item }));

    const stageQuizzes = BASE_QUIZZES.filter((q) => q.stage === currentStage);
    const quizPool = stageQuizzes.length ? stageQuizzes : BASE_QUIZZES;
    const quizRanked = [...quizPool].sort((a, b) => {
      const aMistake = state.mistakeIds.includes(a.id) ? 0 : 1;
      const bMistake = state.mistakeIds.includes(b.id) ? 0 : 1;
      return aMistake - bMistake;
    });
    const pickedQuiz = quizRanked.slice(0, quizNeed).map((item) => ({ kind: 'quiz', item }));

    const steps = [...pickedKata, ...pickedPhrases, ...pickedQuiz];
    if (steps.length === 0) {
      return;
    }

    setDailySession({
      steps,
      idx: 0,
      expanded: false,
      pickedOptionId: null,
      kataRated: 0,
      phraseDone: 0,
      quizTotal: 0,
      quizCorrect: 0,
      completed: false
    });
    setActiveTab('daily');
  };

  const advanceDailyStep = (extra = {}) => {
    setDailySession((prev) => {
      if (!prev) return null;
      const nextIdx = prev.idx + 1;
      const isDone = nextIdx >= prev.steps.length;
      return {
        ...prev,
        ...extra,
        idx: isDone ? prev.idx : nextIdx,
        expanded: false,
        pickedOptionId: null,
        completed: isDone
      };
    });
  };

  const handleDailyRateKatakana = (cardId, level) => {
    setState((prev) => ({
      ...prev,
      katakanaStatus: { ...prev.katakanaStatus, [cardId]: level },
      dailyProgress: {
        ...prev.dailyProgress,
        kataReviewed: prev.dailyProgress.kataReviewed + 1
      }
    }));
    advanceDailyStep({ kataRated: (dailySession?.kataRated || 0) + 1 });
  };

  const handleDailyCompletePhrase = (phraseId) => {
    setState((prev) => {
      const has = prev.masteredPhrases.includes(phraseId);
      return {
        ...prev,
        masteredPhrases: has ? prev.masteredPhrases : [...prev.masteredPhrases, phraseId],
        dailyProgress: {
          ...prev.dailyProgress,
          phrasePracticed: prev.dailyProgress.phrasePracticed + 1
        }
      };
    });
    advanceDailyStep({ phraseDone: (dailySession?.phraseDone || 0) + 1 });
  };

  const handleDailyAnswerQuiz = (question, option) => {
    if (!dailySession || dailySession.pickedOptionId) return;
    setDailySession((prev) =>
      prev
        ? {
            ...prev,
            pickedOptionId: option.id,
            quizTotal: prev.quizTotal + 1,
            quizCorrect: prev.quizCorrect + (option.isCorrect ? 1 : 0)
          }
        : null
    );
    if (option.isCorrect && state.mistakeIds.includes(question.id)) {
      setTimeout(() => showNotice('已從錯題簿移除！', '你已成功掌握呢條日本實景題'), 200);
    }

    setState((prev) => {
      const wasMistake = prev.mistakeIds.includes(question.id);
      let nextMistakes = prev.mistakeIds;
      if (!option.isCorrect && !wasMistake) {
        nextMistakes = [...prev.mistakeIds, question.id];
      } else if (option.isCorrect && wasMistake) {
        nextMistakes = prev.mistakeIds.filter((id) => id !== question.id);
      }

      return {
        ...prev,
        quizStats: {
          total: prev.quizStats.total + 1,
          correct: prev.quizStats.correct + (option.isCorrect ? 1 : 0)
        },
        mistakeIds: nextMistakes,
        dailyProgress: {
          ...prev.dailyProgress,
          quizAnswered: prev.dailyProgress.quizAnswered + 1
        }
      };
    });
  };

  const handleTriggerNotification = async () => {
    const copy =
      state.settings.persona === 'anime'
        ? `【Day ${state.currentDay} 修行召集】喂！今日嘅餐牌片假名同點菜單句練咗未？用 10 分鐘升 Lv，去日本唔使再指手畫腳！`
        : `【旅食アニ日語】晚上好，今日為你準備咗 Day ${state.currentDay} 嘅餐廳訂位與旅行短句，輕鬆聽一聽發音就記實囉。`;

    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        let perm = Notification.permission;
        if (perm === 'default') perm = await Notification.requestPermission();
        if (perm === 'granted') {
          new Notification('旅食アニ日語 TabiMeshi', { body: copy });
          showNotice('已發送瀏覽器通知', copy);
          return;
        }
      } catch {
      }
    }
    showNotice(`每日提示預覽（${state.settings.reminderTime}）`, copy);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tabimeshi-backup-day${state.currentDay}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice('進度備份已匯出', '可於手機或電腦匯入繼續學習');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = assertBackup(JSON.parse(ev.target.result));
        setState({
          ...INITIAL_STATE,
          ...data,
          settings: { ...INITIAL_STATE.settings, ...(data.settings || {}) },
          customItems: { ...INITIAL_STATE.customItems, ...(data.customItems || {}) }
        });
        showNotice('成功還原學習進度！', `目前已恢復至 Day ${data.currentDay} / ${COURSE_DAYS}`);
      } catch {
        showNotice('備份檔格式錯誤', '請選擇由本程式匯出嘅 JSON 檔案');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSyncRemoteUrl = async () => {
    const url = state.settings.liveUrl.trim();
    if (!url) {
      showNotice('請先輸入 JSON 題庫網址', '或點擊下方「模擬載入雲端季節限定餐牌詞庫」體驗動態擴充');
      return;
    }
    setIsSyncing(true);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Fetch failed');
      const json = await res.json();
      setState((prev) => ({
        ...prev,
        customItems: {
          katakana: Array.isArray(json.katakana) ? json.katakana : prev.customItems.katakana,
          phrases: Array.isArray(json.phrases) ? json.phrases : prev.customItems.phrases
        }
      }));
      showNotice('Live JSON 題庫同步完成！', '新詞彙已合併至本地離線快取');
    } catch {
      showNotice('無法讀取該網址，已保留本地離線題庫', '請確認網址公開且支援 CORS JSON 格式');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLoadSeasonalDemo = () => {
    setState((prev) => ({
      ...prev,
      customItems: {
        katakana: CLOUD_SEASONAL_PACK.katakana,
        phrases: CLOUD_SEASONAL_PACK.phrases
      }
    }));
    showNotice(
      '已動態載入「季節限定餐牌擴充包」！',
      '新增片假名（ハイボール、パフェ）及燒肉食法會話，並已快取至本機'
    );
  };


  const filteredKatakana = useMemo(() => {
    return allKatakana.filter((item) => {
      if (kataFilter === 'all') return true;
      if (kataFilter === 'review') {
        const st = state.katakanaStatus[item.id];
        return !st || st === 'hard';
      }
      return item.category === kataFilter;
    });
  }, [allKatakana, kataFilter, state.katakanaStatus]);

  const filteredPhrases = useMemo(() => {
    if (phraseFilter === 'starred') {
      return allPhrases.filter((p) => state.starredPhrases.includes(p.id));
    }
    return allPhrases.filter((p) => p.category === phraseFilter);
  }, [allPhrases, phraseFilter, state.starredPhrases]);

  const filteredQuizzes = useMemo(() => {
    if (quizMode === 'mistakes') {
      return BASE_QUIZZES.filter((q) => state.mistakeIds.includes(q.id));
    }
    const targetStage = stageForQuizMode(quizMode);
    return BASE_QUIZZES.filter((q) => q.stage === targetStage);
  }, [quizMode, state.mistakeIds]);

  const safeKataIdx = filteredKatakana.length ? kataIdx % filteredKatakana.length : 0;
  const safeQuizIdx = filteredQuizzes.length ? quizIdx % filteredQuizzes.length : 0;

  const renderHomeTab = () => (
    <div className="space-y-5">
      {state.settings.reminderEnabled && !state.dailyProgress.bannerDismissed && (
        <div className="bg-[#FFF7ED] border border-[#E6E4DD] rounded-2xl p-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#C2410C] text-white flex items-center justify-center shrink-0 mt-0.5">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#C2410C] block">
                每日學習提示 ・ {state.settings.persona === 'anime' ? '動漫熱血前輩' : '京都女將'}（{state.settings.reminderTime}）
              </span>
              <p className="text-xs sm:text-sm text-[#1C1917] mt-1 leading-relaxed">
                {state.settings.persona === 'anime'
                  ? `「喂！今日係 Day ${state.currentDay} 修行喇！你已經識平假名同漢字，快啲掃埋今日嘅餐廳片假名同點菜單句，去日本自己落單唔求人！」`
                  : `「歡迎回來。今日係 Day ${state.currentDay} 課程，花 10 分鐘溫習幾張餐牌片假名同訂位短句，去旅行就更安心自在。」`}
              </p>
            </div>
          </div>
          <button
            onClick={() =>
              setState((prev) => ({
                ...prev,
                dailyProgress: { ...prev.dailyProgress, bannerDismissed: true }
              }))
            }
            aria-label="關閉提示"
            className="p-1 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className={CHARCOAL_TAG}>Day {state.currentDay} / {COURSE_DAYS}</span>
            <span className={STONE_TAG}>{currentPhase.period}</span>
          </div>
          <span className={VERMILION_TAG}>
            <Flame className="w-3.5 h-3.5 text-[#C2410C]" />
            連續 {state.streak} 日修行
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-[#1C1917]">{currentPhase.title}</h2>
        <p className="text-xs sm:text-sm text-[#57534E] mt-1 leading-relaxed">
          {currentPhase.desc}
        </p>

        <div className="mt-4 bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl p-4">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-2">
            <div>
              <span className="text-[11px] text-[#78716C] block">
                日本實景解讀力（餐牌・食券機・預約網・車站指示）
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl sm:text-3xl font-bold text-[#C2410C]">
                  {comprehensionPercent}%
                </span>
                <span className="text-xs text-[#57534E]">
                  {comprehensionPercent >= 50
                    ? '已突破 50%+ 旅行實景目標！'
                    : `90日目標：50%+（尚差 ${50 - comprehensionPercent}%）`}
                </span>
              </div>
            </div>
            <span className={STONE_TAG}>
              秒識片假名 {masteredKataCount}/{allKatakana.length} ・ 會話 {state.masteredPhrases.length}/{allPhrases.length}
            </span>
          </div>

          <div className="w-full h-2.5 bg-[#E7E5E4] rounded-full overflow-hidden relative">
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-[#1C1917] z-10"
              style={{ left: '50%' }}
              title="50% 目標線"
            />
            <div
              className="h-full bg-[#C2410C] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, comprehensionPercent)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-[#78716C] mt-1.5">
            <span>起點 20% (漢字優勢)</span>
            <span className="font-bold text-[#1C1917]">▲ 50% 旅行睇明一半通關線</span>
            <span>{COMPREHENSION.cap}%+</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#E6E4DD] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="day-select" className="font-semibold text-[#57534E]">
              切換進度日數：
            </label>
            <select
              id="day-select"
              value={state.currentDay}
              onChange={(e) => {
                const d = Number(e.target.value);
                setState((prev) => ({ ...prev, currentDay: d }));
                setQuizMode(quizModeForDay(d));
              }}
              className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-lg px-2.5 py-1.5 font-bold text-[#1C1917] cursor-pointer"
            >
              {Array.from({ length: COURSE_DAYS }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  Day {d} {stageOptionLabel(d)}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleAdvanceDay}
            disabled={state.currentDay >= COURSE_DAYS}
            className="inline-flex items-center gap-1.5 bg-[#C2410C] hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-opacity cursor-pointer disabled:opacity-40"
          >
            完成今日修行（推進至 Day {Math.min(COURSE_DAYS, state.currentDay + 1)}）
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-[#1C1917] text-base">
              今日漸進式任務（Day {state.currentDay}）
            </h3>
            <p className="text-xs text-[#78716C] mt-0.5">
              一鍵連貫完成片假名、會話與實景測試，或自由進入各分頁練習
            </p>
          </div>
          <span className={missions.allDone ? VERMILION_TAG : STONE_TAG}>
            {[missions.m1, missions.m2, missions.m3].filter(Boolean).length} / 3 已完成
          </span>
        </div>

        {(() => {
          const dp = state.dailyProgress;
          const doneSteps =
            Math.min(3, dp.kataReviewed) +
            Math.min(2, dp.phrasePracticed) +
            Math.min(1, dp.quizAnswered);
          const totalSteps = 6;
          const pct = Math.round((doneSteps / totalSteps) * 100);

          return (
            <div
              className={`rounded-xl p-4 border ${
                missions.allDone
                  ? 'bg-[#FFF7ED] border-[#C2410C]'
                  : 'bg-[#F8F7F4] border-[#E6E4DD]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-[#1C1917]">
                  {missions.allDone
                    ? `Day ${state.currentDay} 今日修行已完結！`
                    : `今日修行總進度：${doneSteps} / ${totalSteps} 步`}
                </span>
                <span className="text-xs font-bold text-[#C2410C]">{pct}%</span>
              </div>
              <div className="w-full h-2 bg-[#E7E5E4] rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-[#C2410C] rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>

              {missions.allDone ? (
                <div className="flex flex-wrap items-center gap-2">
                  {state.currentDay < COURSE_DAYS && (
                    <button
                      onClick={handleAdvanceDay}
                      className="inline-flex items-center gap-1.5 bg-[#C2410C] hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                    >
                      推進至 Day {state.currentDay + 1}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => startDailySession(true)}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-[#F5F5F4] text-[#1C1917] border border-[#E6E4DD] text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    再複習一輪
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => startDailySession(false)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#C2410C] hover:opacity-95 text-white text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  {doneSteps === 0
                    ? '開始今日修行（共 6 步）'
                    : `繼續今日修行（尚餘 ${totalSteps - doneSteps} 步）`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })()}

        <div className="pt-1">
          <span className="text-[11px] font-semibold text-[#78716C] block mb-2">
            或單獨進入各分頁自由練習：
          </span>
        </div>

        <button
          onClick={() => setActiveTab('katakana')}
          className="w-full text-left bg-[#F8F7F4] hover:bg-[#F5F5F4] border border-[#E6E4DD] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                missions.m1
                  ? 'bg-[#C2410C] text-white border-[#C2410C]'
                  : 'bg-white text-[#1C1917] border-[#E6E4DD]'
              }`}
            >
              {missions.m1 ? <Check className="w-4 h-4" /> : 'ア'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={STONE_TAG}>Mission 1 ・ 片假名破冰</span>
                <span className="text-xs text-[#57534E] font-semibold">
                  今日已練 {Math.min(3, state.dailyProgress.kataReviewed)} / 3 張
                </span>
              </div>
              <h4 className="font-bold text-[#1C1917] text-sm sm:text-base mt-1 group-hover:text-[#C2410C]">
                平假名橋樑法：攻克餐廳＆便利店高頻片假名
              </h4>
              <p className="text-xs text-[#57534E] mt-0.5">
                分辨 ライス vs アイス、ラストオーダー、コース、アラカルト
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#78716C] group-hover:text-[#C2410C] shrink-0" />
        </button>

        <button
          onClick={() => setActiveTab('phrases')}
          className="w-full text-left bg-[#F8F7F4] hover:bg-[#F5F5F4] border border-[#E6E4DD] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                missions.m2
                  ? 'bg-[#C2410C] text-white border-[#C2410C]'
                  : 'bg-white text-[#1C1917] border-[#E6E4DD]'
              }`}
            >
              {missions.m2 ? <Check className="w-4 h-4" /> : '話'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={STONE_TAG}>Mission 2 ・ 餐廳＆動漫會話</span>
                <span className="text-xs text-[#57534E] font-semibold">
                  今日已掌握 {Math.min(2, state.dailyProgress.phrasePracticed)} / 2 句
                </span>
              </div>
              <h4 className="font-bold text-[#1C1917] text-sm sm:text-base mt-1 group-hover:text-[#C2410C]">
                訂位報到・落單走蔥少冰・動漫口語轉換（單字 ➔ 萬能單句）
              </h4>
              <p className="text-xs text-[#57534E] mt-0.5">
                先學 Lv.1 單字急救開口，再進階 Lv.2 完整禮貌單句
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#78716C] group-hover:text-[#C2410C] shrink-0" />
        </button>

        <button
          onClick={() => {
            setQuizMode(quizModeForStage(currentStage));
            setActiveTab('quiz');
          }}
          className="w-full text-left bg-[#F8F7F4] hover:bg-[#F5F5F4] border border-[#E6E4DD] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                missions.m3
                  ? 'bg-[#C2410C] text-white border-[#C2410C]'
                  : 'bg-white text-[#1C1917] border-[#E6E4DD]'
              }`}
            >
              {missions.m3 ? <Check className="w-4 h-4" /> : '測'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={STONE_TAG}>Mission 3 ・ 實景 50% 測試</span>
                <span className="text-xs text-[#57534E] font-semibold">
                  今日已測 {Math.min(1, state.dailyProgress.quizAnswered)} / 1 題
                </span>
                {state.mistakeIds.length > 0 && (
                  <span className={VERMILION_TAG}>錯題簿 {state.mistakeIds.length} 題待清</span>
                )}
              </div>
              <h4 className="font-bold text-[#1C1917] text-sm sm:text-base mt-1 group-hover:text-[#C2410C]">
                店員對話 Roleplay ＆ 拉麵食券機／居酒屋平板實測
              </h4>
              <p className="text-xs text-[#57534E] mt-0.5">
                訓練用「漢字＋關鍵片假名」即時睇明 50% 以上現場意思
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#78716C] group-hover:text-[#C2410C] shrink-0" />
        </button>
      </div>
    </div>
  );

  const renderKatakanaTab = () => {
    const categories = [
      { id: 'all', label: '全部' },
      { id: 'menu', label: '餐廳餐牌' },
      { id: 'drink', label: '飲品便利店' },
      { id: 'anime', label: '動漫聖地' },
      { id: 'travel', label: '交通酒店' },
      { id: 'review', label: '待溫習' }
    ];

    const card = filteredKatakana[safeKataIdx];
    const cardStatus = card ? state.katakanaStatus[card.id] : null;
    const masteredInFilter = filteredKatakana.filter(
      (item) => state.katakanaStatus[item.id] === 'easy'
    ).length;
    const deckProgress = filteredKatakana.length
      ? kataCompleted
        ? 100
        : Math.round(((safeKataIdx + 1) / filteredKatakana.length) * 100)
      : 0;

    return (
      <div className="space-y-4">
        <div className="bg-white border border-[#E6E4DD] rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <span className={STONE_TAG}>平假名對照橋樑 ・ 專攻片假名盲點</span>
              <h2 className="text-lg font-bold text-[#1C1917] mt-1">
                片假名破冰館（總已秒識 {masteredKataCount} / {allKatakana.length}）
              </h2>
            </div>
            {filteredKatakana.length > 0 && (
              <span className={VERMILION_TAG}>
                本分類已秒識 {masteredInFilter} / {filteredKatakana.length}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setKataFilter(c.id);
                  setKataIdx(0);
                  setKataExpanded(false);
                  setKataCompleted(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  kataFilter === c.id
                    ? 'bg-[#292524] text-white border-[#292524]'
                    : 'bg-[#F8F7F4] text-[#57534E] border-[#E6E4DD] hover:text-[#1C1917]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {filteredKatakana.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[#E6E4DD]">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#57534E] mb-1.5">
                <span>
                  本輪進度：{kataCompleted ? filteredKatakana.length : safeKataIdx + 1} /{' '}
                  {filteredKatakana.length} 張
                </span>
                <span className="text-[#C2410C]">{deckProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#E7E5E4] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C2410C] rounded-full transition-all duration-300"
                  style={{ width: `${deckProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {!card ? (
          <div className="bg-white border border-[#E6E4DD] rounded-2xl p-8 text-center">
            <CheckCircle2 className="w-8 h-8 text-[#C2410C] mx-auto mb-2" />
            <p className="font-bold text-[#1C1917]">此分類暫無「待溫習」卡片！</p>
            <p className="text-xs text-[#78716C] mt-1">請切換至「全部」或「餐廳餐牌」繼續練習。</p>
          </div>
        ) : kataCompleted ? (
          <div className="bg-white border-2 border-[#C2410C] rounded-2xl p-6 sm:p-8 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-[#C2410C] mx-auto" />
            <div>
              <span className={VERMILION_TAG}>本輪已完成</span>
              <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] mt-2">
                已完成此分類全部 {filteredKatakana.length} 張片假名！
              </h3>
              <p className="text-xs sm:text-sm text-[#57534E] mt-1">
                此分類目前已秒識 {masteredInFilter} / {filteredKatakana.length} 張，不會再自動重頭循環。
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                onClick={() => {
                  setKataIdx(0);
                  setKataExpanded(false);
                  setKataCompleted(false);
                }}
                className="inline-flex items-center gap-1.5 bg-[#C2410C] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                再練一次
              </button>
              <button
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center gap-1.5 bg-[#F8F7F4] border border-[#E6E4DD] text-[#1C1917] text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                返回首頁
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#E6E4DD] rounded-2xl overflow-hidden">
            <div className="bg-[#F8F7F4] px-4 sm:px-6 py-3 border-b border-[#E6E4DD] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={CHARCOAL_TAG}>Lv.{card.stage}</span>
                <span className={STONE_TAG}>
                  {safeKataIdx + 1} / {filteredKatakana.length}
                </span>
                {cardStatus === 'easy' && <span className={VERMILION_TAG}>秒識 ✓</span>}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (safeKataIdx === 0) return;
                    setKataExpanded(false);
                    setKataIdx(safeKataIdx - 1);
                  }}
                  disabled={safeKataIdx === 0}
                  aria-label="上一張"
                  className="p-1.5 rounded-lg bg-white border border-[#E6E4DD] text-[#1C1917] hover:bg-[#F5F5F4] cursor-pointer disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setKataExpanded(false);
                    if (safeKataIdx + 1 >= filteredKatakana.length) {
                      setKataCompleted(true);
                    } else {
                      setKataIdx(safeKataIdx + 1);
                    }
                  }}
                  aria-label="下一張"
                  className="p-1.5 rounded-lg bg-white border border-[#E6E4DD] text-[#1C1917] hover:bg-[#F5F5F4] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => playJapanese(card.katakana, `kata-${card.id}`)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    speakingKey === `kata-${card.id}`
                      ? 'bg-[#C2410C] text-white border-[#C2410C]'
                      : 'bg-white text-[#1C1917] border-[#E6E4DD] hover:border-[#1C1917]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  🔊 聽發音
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8 text-center">
              <p className="text-xs text-[#78716C]">用你熟悉嘅平假名讀出呢組片假名：</p>
              <div className="text-3xl sm:text-5xl font-bold tracking-wider text-[#1C1917] my-4">
                {card.katakana}
              </div>

              {(state.settings.showFurigana || state.settings.showRomaji) && (
                <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-[#F8F7F4] border border-[#E6E4DD] px-4 py-1.5 rounded-full text-xs sm:text-sm mb-5">
                  {state.settings.showFurigana && (
                    <span className="font-bold text-[#1C1917]">平假名：{card.hiragana}</span>
                  )}
                  {state.settings.showFurigana && state.settings.showRomaji && (
                    <span className="text-[#D6D3D1]">|</span>
                  )}
                  {state.settings.showRomaji && (
                    <span className="text-[#57534E] font-mono">
                      {card.romaji}（粵音近似：{card.cantonese}）
                    </span>
                  )}
                </div>
              )}

              {!kataExpanded ? (
                <div className="pt-1">
                  <button
                    onClick={() => setKataExpanded(true)}
                    className="inline-flex items-center gap-2 bg-[#292524] hover:bg-[#1C1917] text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4" />
                    翻開意思・字形聯想＆真實餐牌例句
                  </button>
                </div>
              ) : (
                <div className="text-left bg-[#F8F7F4] border border-[#E6E4DD] rounded-2xl p-4 sm:p-5 space-y-3 mt-1">
                  <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-2.5">
                    <div>
                      <span className="text-[11px] text-[#78716C] block">中文意思</span>
                      <span className="text-lg sm:text-xl font-bold text-[#C2410C]">
                        {card.meaning}
                      </span>
                    </div>
                    <button
                      onClick={() => setKataExpanded(false)}
                      className="text-xs text-[#78716C] hover:text-[#1C1917] underline cursor-pointer"
                    >
                      收起
                    </button>
                  </div>

                  <div className="bg-white border border-[#E6E4DD] rounded-xl p-3.5">
                    <span className="text-xs font-bold text-[#1C1917] block mb-1">
                      廣東話字形聯想記憶法：
                    </span>
                    <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                      {card.mnemonic}
                    </p>
                  </div>

                  <div className="bg-white border border-[#E6E4DD] rounded-xl p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] text-[#78716C] block">真實日本餐牌／告示例句：</span>
                      <p className="font-bold text-[#1C1917] text-sm sm:text-base mt-0.5">
                        {card.menuExample}
                      </p>
                      <p className="text-xs text-[#57534E] mt-0.5">{card.menuMeaning}</p>
                    </div>
                    <button
                      onClick={() => playJapanese(card.menuExample, `kata-ex-${card.id}`)}
                      aria-label="朗讀餐牌例句"
                      className={`p-2.5 rounded-full border shrink-0 cursor-pointer ${
                        speakingKey === `kata-ex-${card.id}`
                          ? 'bg-[#C2410C] text-white border-[#C2410C]'
                          : 'bg-[#F8F7F4] text-[#1C1917] border-[#E6E4DD]'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-[#F8F7F4] px-4 sm:px-6 py-3.5 border-t border-[#E6E4DD]">
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'hard', label: '未熟', sub: '放入待溫習' },
                  { id: 'good', label: '有印象', sub: '聽日再溫' },
                  { id: 'easy', label: '秒識 ✓', sub: '已掌握' }
                ].map((btn) => {
                  const active = cardStatus === btn.id;
                  const cls =
                    btn.id === 'easy' && active
                      ? 'bg-[#C2410C] text-white border-[#C2410C]'
                      : active
                      ? 'bg-[#292524] text-white border-[#292524]'
                      : 'bg-white hover:bg-[#F5F5F4] text-[#1C1917] border-[#E6E4DD]';
                  return (
                    <button
                      key={btn.id}
                      onClick={() => handleRateKatakana(card.id, btn.id, filteredKatakana.length)}
                      className={`py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${cls}`}
                    >
                      {btn.label}
                      <span
                        className={`block text-[10px] font-normal mt-0.5 ${
                          active ? 'opacity-85' : 'text-[#78716C]'
                        }`}
                      >
                        {btn.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderPhrasesTab = () => {
    const categories = [
      { id: 'booking', label: '訂位＆入座' },
      { id: 'ordering', label: '下單＆客製' },
      { id: 'bill', label: '埋單＆查詢' },
      { id: 'anime', label: '動漫語感轉換' },
      { id: 'starred', label: `已收藏 (${state.starredPhrases.length})` }
    ];

    const masteredInPhraseFilter = filteredPhrases.filter((p) =>
      state.masteredPhrases.includes(p.id)
    ).length;
    const phraseProgress = filteredPhrases.length
      ? Math.round((masteredInPhraseFilter / filteredPhrases.length) * 100)
      : 0;

    return (
      <div className="space-y-4">
        <div className="bg-white border border-[#E6E4DD] rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <span className={STONE_TAG}>雙階梯設計：Lv.1 單字急救 ➔ Lv.2 萬能禮貌單句</span>
              <h2 className="text-lg font-bold text-[#1C1917] mt-1">
                餐廳訂位點菜 ＆ 動漫語感轉換庫
              </h2>
            </div>
            <span className={VERMILION_TAG}>
              總已掌握 {state.masteredPhrases.length} / {allPhrases.length} 句
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setPhraseFilter(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  phraseFilter === cat.id
                    ? 'bg-[#292524] text-white border-[#292524]'
                    : 'bg-[#F8F7F4] text-[#57534E] border-[#E6E4DD] hover:text-[#1C1917]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {filteredPhrases.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[#E6E4DD]">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#57534E] mb-1.5">
                <span>
                  此分類已掌握：{masteredInPhraseFilter} / {filteredPhrases.length} 句
                </span>
                <span className="text-[#C2410C]">{phraseProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#E7E5E4] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C2410C] rounded-full transition-all duration-300"
                  style={{ width: `${phraseProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {filteredPhrases.length === 0 ? (
          <div className="bg-white border border-[#E6E4DD] rounded-2xl p-8 text-center text-xs text-[#78716C]">
            尚未收藏任何句子，可撳卡片右上角「★」收藏現場急救句。
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPhrases.map((item) => {
              const isStarred = state.starredPhrases.includes(item.id);
              const isMastered = state.masteredPhrases.includes(item.id);

              return (
                <div
                  key={item.id}
                  className="bg-white border border-[#E6E4DD] rounded-2xl p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E6E4DD] pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={CHARCOAL_TAG}>Month {item.stage}</span>
                        <span className={STONE_TAG}>{item.kanjiClue}</span>
                      </div>
                      <h3 className="font-bold text-[#1C1917] text-sm sm:text-base">
                        {item.situation}
                      </h3>
                      {item.animeRaw && (
                        <p className="text-xs text-[#57534E] mt-1 font-medium">{item.animeRaw}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => toggleStarPhrase(item.id)}
                        aria-label="收藏重點"
                        className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          isStarred
                            ? 'bg-[#FFF7ED] text-[#C2410C] border-[#C2410C]'
                            : 'bg-[#F8F7F4] text-[#57534E] border-[#E6E4DD]'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-[#C2410C]' : ''}`} />
                        ★
                      </button>
                      <button
                        onClick={() => toggleMasterPhrase(item.id)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          isMastered
                            ? 'bg-[#C2410C] text-white border-[#C2410C]'
                            : 'bg-[#F8F7F4] text-[#1C1917] border-[#E6E4DD] hover:border-[#1C1917]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {isMastered ? '已掌握' : '標記掌握'}
                      </button>
                    </div>
                  </div>

                  <div
                    className={`grid gap-3 ${
                      viewportMode === 'desktop' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    <div className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl p-3.5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className={STONE_TAG}>Lv.1 單字急救（1–2詞即通）</span>
                          <button
                            onClick={() => playJapanese(item.lv1.jp, `lv1-${item.id}`)}
                            aria-label="播放 Lv.1 發音"
                            className={`p-1.5 rounded-full border cursor-pointer ${
                              speakingKey === `lv1-${item.id}`
                                ? 'bg-[#C2410C] text-white border-[#C2410C]'
                                : 'bg-white text-[#1C1917] border-[#E6E4DD]'
                            }`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        {state.settings.showFurigana && (
                          <p className="text-xs text-[#57534E]">{item.lv1.furi}</p>
                        )}
                        <p className="text-base sm:text-lg font-bold text-[#1C1917] mt-0.5">
                          {item.lv1.jp}
                        </p>
                        {state.settings.showRomaji && (
                          <p className="text-[11px] font-mono text-[#78716C] mt-1">
                            {item.lv1.romaji}
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-[#57534E] mt-2.5 pt-2 border-t border-[#E6E4DD]">
                        {item.lv1.meaning}
                      </p>
                    </div>

                    <div className="bg-white border border-[#292524]/30 rounded-xl p-3.5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className={CHARCOAL_TAG}>Lv.2 萬能禮貌單句</span>
                          <button
                            onClick={() => playJapanese(item.lv2.jp, `lv2-${item.id}`)}
                            aria-label="播放 Lv.2 發音"
                            className={`p-1.5 rounded-full border cursor-pointer ${
                              speakingKey === `lv2-${item.id}`
                                ? 'bg-[#C2410C] text-white border-[#C2410C]'
                                : 'bg-[#F8F7F4] text-[#1C1917] border-[#E6E4DD]'
                            }`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        {state.settings.showFurigana && (
                          <p className="text-xs text-[#57534E]">{item.lv2.furi}</p>
                        )}
                        <p className="text-base sm:text-lg font-bold text-[#1C1917] mt-0.5">
                          {item.lv2.jp}
                        </p>
                        {state.settings.showRomaji && (
                          <p className="text-[11px] font-mono text-[#78716C] mt-1">
                            {item.lv2.romaji}
                          </p>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-[#C2410C] mt-2.5 pt-2 border-t border-[#E6E4DD]">
                        {item.lv2.meaning}
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl px-3.5 py-2.5 text-xs text-[#57534E]">
                    <span className="font-bold text-[#1C1917] mr-1.5">現場貼士：</span>
                    {item.tip}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderQuizTab = () => {
    const modes = [
      { id: 'lv1', label: 'Lv.1 初階' },
      { id: 'lv2', label: 'Lv.2 進階' },
      { id: 'lv3', label: 'Lv.3 實戰' },
      { id: 'mistakes', label: `錯題重溫 (${state.mistakeIds.length})` }
    ];

    const q = filteredQuizzes[safeQuizIdx];
    const accuracy =
      state.quizStats.total > 0
        ? Math.round((state.quizStats.correct / state.quizStats.total) * 100)
        : 0;
    const quizProgress = filteredQuizzes.length
      ? quizCompleted
        ? 100
        : Math.round(((safeQuizIdx + 1) / filteredQuizzes.length) * 100)
      : 0;

    return (
      <div className="space-y-4">
        <div className="bg-white border border-[#E6E4DD] rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <span className={STONE_TAG}>50% 漢字＆片假名線索拆解 ・ 即時錯題追蹤</span>
              <h2 className="text-lg font-bold text-[#1C1917] mt-1">
                日本餐廳實景測試＆錯題簿
              </h2>
            </div>
            <span className={STONE_TAG}>
              累積答對 {state.quizStats.correct}/{state.quizStats.total}（{accuracy}%）
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {modes.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setQuizMode(m.id);
                  setQuizIdx(0);
                  setPickedOptionId(null);
                  setQuizCompleted(false);
                  setQuizRoundStats({ answered: 0, correct: 0 });
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  quizMode === m.id
                    ? 'bg-[#292524] text-white border-[#292524]'
                    : 'bg-[#F8F7F4] text-[#57534E] border-[#E6E4DD] hover:text-[#1C1917]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {filteredQuizzes.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[#E6E4DD]">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#57534E] mb-1.5">
                <span>
                  本輪進度：{quizCompleted ? filteredQuizzes.length : safeQuizIdx + 1} /{' '}
                  {filteredQuizzes.length} 題
                </span>
                <span className="text-[#C2410C]">{quizProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#E7E5E4] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C2410C] rounded-full transition-all duration-300"
                  style={{ width: `${quizProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {!q ? (
          <div className="bg-white border border-[#E6E4DD] rounded-2xl p-8 text-center">
            <CheckCircle2 className="w-8 h-8 text-[#C2410C] mx-auto mb-2" />
            <p className="font-bold text-[#1C1917]">錯題簿清零！目前冇待重溫錯題</p>
            <p className="text-xs text-[#78716C] mt-1">
              請揀選上方 Lv.1 – Lv.3 繼續挑戰店員 Roleplay 同餐牌食券機題目。
            </p>
          </div>
        ) : quizCompleted ? (
          <div className="bg-white border-2 border-[#C2410C] rounded-2xl p-6 sm:p-8 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-[#C2410C] mx-auto" />
            <div>
              <span className={VERMILION_TAG}>本輪測試已完成</span>
              <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] mt-2">
                已完成全部 {filteredQuizzes.length} 題實景測試！
              </h3>
              <p className="text-xs sm:text-sm text-[#57534E] mt-1">
                本輪答對 {quizRoundStats.correct} / {quizRoundStats.answered} 題 ・ 錯題簿尚餘{' '}
                {state.mistakeIds.length} 題
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                onClick={() => {
                  setQuizIdx(0);
                  setPickedOptionId(null);
                  setQuizCompleted(false);
                  setQuizRoundStats({ answered: 0, correct: 0 });
                }}
                className="inline-flex items-center gap-1.5 bg-[#C2410C] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                再測一次
              </button>
              <button
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center gap-1.5 bg-[#F8F7F4] border border-[#E6E4DD] text-[#1C1917] text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                返回首頁
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#E6E4DD] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-3">
              <div className="flex items-center gap-2">
                <span className={CHARCOAL_TAG}>
                  {q.type === 'roleplay' ? '🗣️ 店員對話 Roleplay' : '📟 實景餐牌／食券機'}
                </span>
                <span className={STONE_TAG}>
                  第 {safeQuizIdx + 1} / {filteredQuizzes.length} 題
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {filteredQuizzes.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setQuizIdx(idx);
                      setPickedOptionId(null);
                    }}
                    className={`w-7 h-7 rounded-lg text-xs font-bold cursor-pointer ${
                      safeQuizIdx === idx
                        ? 'bg-[#C2410C] text-white'
                        : 'bg-[#F8F7F4] text-[#57534E] border border-[#E6E4DD]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {q.type === 'roleplay' ? (
              <div className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#57534E]">{q.staffRole}</span>
                  <button
                    onClick={() => playJapanese(q.staffJp, `quiz-${q.id}`)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                      speakingKey === `quiz-${q.id}`
                        ? 'bg-[#C2410C] text-white border-[#C2410C]'
                        : 'bg-white text-[#1C1917] border-[#E6E4DD]'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" /> 聽店員發音
                  </button>
                </div>
                <p className="text-base sm:text-lg font-bold text-[#1C1917] leading-snug">
                  「{q.staffJp}」
                </p>
                <div>
                  <span className={STONE_TAG}>{q.clue}</span>
                </div>
              </div>
            ) : (
              <div className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-2">
                  <span className="text-xs font-bold text-[#1C1917]">{q.boardTitle}</span>
                  <span className={STONE_TAG}>日本實景模擬</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.boardRows.map((row) => (
                    <div
                      key={row.tag}
                      className="bg-white border border-[#E6E4DD] rounded-lg p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className={CHARCOAL_TAG}>{row.tag}</span>
                        <p className="text-xs sm:text-sm font-bold text-[#1C1917] mt-1">
                          {row.title}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#57534E] shrink-0">
                        {row.price}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-1">
                  <span className={STONE_TAG}>{q.clue}</span>
                </div>
              </div>
            )}

            <div className="border-l-2 border-[#C2410C] bg-[#F8F7F4] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#1C1917]">
              {q.question}
            </div>

            <div className="space-y-2.5">
              {q.options.map((opt) => {
                const isPicked = pickedOptionId === opt.id;
                let borderStyle = 'bg-white hover:bg-[#F8F7F4] border-[#E6E4DD]';
                if (pickedOptionId) {
                  if (opt.isCorrect) {
                    borderStyle = 'bg-[#FFF7ED] border-[#C2410C] ring-1 ring-[#C2410C]';
                  } else if (isPicked) {
                    borderStyle = 'bg-[#F5F5F4] border-[#292524]';
                  } else {
                    borderStyle = 'bg-white opacity-60 border-[#E6E4DD]';
                  }
                }

                return (
                  <div
                    key={opt.id}
                    onClick={() => handleAnswerQuiz(q, opt)}
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${borderStyle}`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={CHARCOAL_TAG}>{opt.id}</span>
                        {opt.furi && state.settings.showFurigana && (
                          <span className="text-xs text-[#78716C]">{opt.furi}</span>
                        )}
                      </div>
                      <p className="text-sm sm:text-base font-bold text-[#1C1917] mt-1">
                        {opt.text}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {opt.furi && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playJapanese(opt.text, `opt-${q.id}-${opt.id}`);
                          }}
                          aria-label="朗讀選項"
                          className="p-1.5 rounded-full bg-[#F8F7F4] border border-[#E6E4DD] text-[#1C1917] cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {pickedOptionId && opt.isCorrect && (
                        <Check className="w-5 h-5 text-[#C2410C]" />
                      )}
                      {isPicked && !opt.isCorrect && <X className="w-5 h-5 text-[#1C1917]" />}
                    </div>
                  </div>
                );
              })}
            </div>

            {pickedOptionId && (
              <div className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-[#1C1917] leading-relaxed flex-1">
                  <span className="font-bold text-[#C2410C] mr-1.5">廣東話實戰解析：</span>
                  {q.explanation}
                </p>
                <button
                  onClick={() => {
                    setPickedOptionId(null);
                    if (safeQuizIdx + 1 >= filteredQuizzes.length) {
                      setQuizCompleted(true);
                    } else {
                      setQuizIdx(safeQuizIdx + 1);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 bg-[#292524] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer shrink-0"
                >
                  {safeQuizIdx + 1 >= filteredQuizzes.length ? '完成本輪測試' : '下一題'}{' '}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderSettingsTab = () => (
    <div
      className={`grid gap-5 ${
        viewportMode === 'desktop' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
      }`}
    >
      <div
        className={`${
          viewportMode === 'desktop' ? 'lg:col-span-7' : ''
        } bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-4`}
      >
        <div>
          <span className={STONE_TAG}>每日程度加深 ・ 90日通關藍圖</span>
          <h2 className="text-lg font-bold text-[#1C1917] mt-1">
            3 個月日本自助旅行＆餐廳實戰路線圖
          </h2>
        </div>

        <div className="space-y-3.5">
          {ROADMAP_PHASES.map((phase) => {
            const isCurrent = currentStage === phase.stage;
            return (
              <div
                key={phase.stage}
                className={`rounded-xl p-4 border ${
                  isCurrent
                    ? 'bg-[#FFF7ED]/60 border-[#C2410C]'
                    : 'bg-[#F8F7F4] border-[#E6E4DD]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-[#78716C]">{phase.period}</span>
                  <span className={isCurrent ? VERMILION_TAG : STONE_TAG}>{phase.target}</span>
                </div>
                <h3 className="font-bold text-[#1C1917] text-sm sm:text-base">{phase.title}</h3>
                <ul className="mt-2.5 space-y-1.5">
                  {phase.bullets.map((b, i) => (
                    <li key={i} className="text-xs text-[#57534E] flex items-start gap-2">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          isCurrent ? 'text-[#C2410C]' : 'text-[#78716C]'
                        }`}
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div className={`${viewportMode === 'desktop' ? 'lg:col-span-5' : ''} space-y-4`}>
        <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#1C1917] text-base">每日學習提示設定</h3>
            <button
              onClick={() => updateSetting('reminderEnabled', !state.settings.reminderEnabled)}
              aria-label="開關每日提示"
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors cursor-pointer ${
                state.settings.reminderEnabled
                  ? 'bg-[#C2410C] justify-end'
                  : 'bg-[#D6D3D1] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white block" />
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#57534E] block mb-1">
              提醒時間（Web ＆ 手機同步）
            </label>
            <input
              type="time"
              value={state.settings.reminderTime}
              onChange={(e) => updateSetting('reminderTime', e.target.value)}
              className="w-full bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl px-3 py-2 text-sm font-bold text-[#1C1917]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#57534E] block mb-1.5">
              提示語氣風格
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'anime', title: '動漫熱血前輩', desc: '直接熱血催促打卡' },
                { id: 'okami', title: '京都女將', desc: '溫柔有禮提醒溫習' }
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => updateSetting('persona', p.id)}
                  className={`p-2.5 rounded-xl border text-left text-xs cursor-pointer ${
                    state.settings.persona === p.id
                      ? 'bg-[#FFF7ED] border-[#C2410C] text-[#1C1917] font-bold'
                      : 'bg-[#F8F7F4] border-[#E6E4DD] text-[#57534E]'
                  }`}
                >
                  {p.title}
                  <span className="block text-[10px] font-normal text-[#78716C] mt-0.5">
                    {p.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleTriggerNotification}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-[#292524] hover:bg-[#1C1917] text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            即時測試每日學習通知
          </button>
        </div>

        <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-3.5">
          <div>
            <span className={STONE_TAG}>Hybrid 混合資料架構（離線優先＋雲端擴充）</span>
            <h3 className="font-bold text-[#1C1917] text-base mt-1">
              Live 題庫同步 ＆ 進度備份
            </h3>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#57534E] block">
              自訂 Live JSON 題庫 URL（選填，例如 GitHub Raw / Supabase）
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="https://example.com/tabimeshi-pack.json"
                value={state.settings.liveUrl}
                onChange={(e) => updateSetting('liveUrl', e.target.value)}
                className="flex-1 bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl px-3 py-2 text-xs text-[#1C1917]"
              />
              <button
                onClick={handleSyncRemoteUrl}
                disabled={isSyncing}
                className="px-3 py-2 rounded-xl bg-[#292524] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                同步
              </button>
            </div>

            <button
              onClick={handleLoadSeasonalDemo}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-[#FFF7ED] hover:bg-[#F8F7F4] text-[#C2410C] border border-[#C2410C]/40 text-xs font-bold py-2.5 px-3 rounded-xl cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              模擬載入雲端「季節限定餐牌詞庫」（ハイボール・パフェ・燒肉食法）
            </button>
            {state.customItems.katakana.length > 0 && (
              <p className="text-[11px] text-[#57534E]">
                ✓ 目前已合併 {state.customItems.katakana.length} 張雲端片假名卡及{' '}
                {state.customItems.phrases.length} 組雲端會話至本機快取。
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-[#E6E4DD] grid grid-cols-2 gap-2">
            <button
              onClick={handleExportJson}
              className="inline-flex items-center justify-center gap-1.5 bg-[#F8F7F4] hover:bg-[#F5F5F4] border border-[#E6E4DD] text-[#1C1917] text-xs font-bold py-2.5 rounded-xl cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              匯出 JSON 備份
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 bg-[#F8F7F4] hover:bg-[#F5F5F4] border border-[#E6E4DD] text-[#1C1917] text-xs font-bold py-2.5 rounded-xl cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              匯入 JSON 備份
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>

          <div className="pt-2 border-t border-[#E6E4DD]">
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#78716C] hover:text-[#C2410C] py-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                重設所有學習進度
              </button>
            ) : (
              <div className="bg-[#FFF7ED] border border-[#C2410C] rounded-xl p-3 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1C1917]">確定清除全部紀錄？</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#E6E4DD] text-xs font-semibold text-[#57534E] cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      localStorage.removeItem(STORAGE_KEY);
                      setState(INITIAL_STATE);
                      setConfirmReset(false);
                      showNotice('已重設所有進度', '重新由 Day 1 開始修行');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#C2410C] text-white text-xs font-bold cursor-pointer"
                  >
                    確定重設
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDailySession = () => {
    if (!dailySession || dailySession.steps.length === 0) {
      return renderHomeTab();
    }

    const totalSteps = dailySession.steps.length;
    const currentStep = dailySession.steps[dailySession.idx];
    const progressPct = dailySession.completed
      ? 100
      : Math.round(((dailySession.idx + 1) / totalSteps) * 100);
    const kindLabel =
      currentStep?.kind === 'katakana'
        ? '片假名破冰'
        : currentStep?.kind === 'phrase'
        ? '餐廳＆動漫會話'
        : '實景測試';

    return (
      <div className="space-y-4">
        <div className="bg-white border border-[#E6E4DD] rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <button
              onClick={() => {
                setDailySession(null);
                setActiveTab('home');
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              返回首頁
            </button>
            <span className={dailySession.completed ? VERMILION_TAG : CHARCOAL_TAG}>
              {dailySession.completed
                ? `Day ${state.currentDay} 已完成`
                : `步驟 ${dailySession.idx + 1} / ${totalSteps} ・ ${kindLabel}`}
            </span>
          </div>

          <div className="w-full h-2 bg-[#E7E5E4] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#C2410C] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {dailySession.completed ? (
          <div className="bg-white border-2 border-[#C2410C] rounded-2xl p-6 sm:p-8 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#C2410C] mx-auto" />
            <div>
              <span className={VERMILION_TAG}>今日修行完結</span>
              <h2 className="text-xl font-bold text-[#1C1917] mt-2">
                Day {state.currentDay} 今日修行已完成！
              </h2>
              <p className="text-xs sm:text-sm text-[#57534E] mt-1">
                本輪完成：片假名 {dailySession.kataRated} 張 ・ 會話 {dailySession.phraseDone} 句 ・
                測試 {dailySession.quizCorrect}/{dailySession.quizTotal} 題
              </p>
              <p className="text-xs font-semibold text-[#C2410C] mt-1">
                目前日本實景解讀力：{comprehensionPercent}%
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              {state.currentDay < COURSE_DAYS && (
                <button
                  onClick={() => {
                    handleAdvanceDay();
                    setDailySession(null);
                    setActiveTab('home');
                  }}
                  className="inline-flex items-center gap-1.5 bg-[#C2410C] hover:opacity-95 text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  推進至 Day {state.currentDay + 1}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => {
                  setDailySession(null);
                  setActiveTab('home');
                }}
                className="inline-flex items-center gap-1.5 bg-[#F8F7F4] border border-[#E6E4DD] text-[#1C1917] text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
              >
                返回首頁
              </button>
            </div>
          </div>
        ) : currentStep.kind === 'katakana' ? (
          <div className="bg-white border border-[#E6E4DD] rounded-2xl overflow-hidden">
            <div className="bg-[#F8F7F4] px-4 sm:px-6 py-3 border-b border-[#E6E4DD] flex items-center justify-between gap-2">
              <span className={CHARCOAL_TAG}>Lv.{currentStep.item.stage} ・ 片假名</span>
              <button
                onClick={() =>
                  playJapanese(currentStep.item.katakana, `daily-kata-${currentStep.item.id}`)
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  speakingKey === `daily-kata-${currentStep.item.id}`
                    ? 'bg-[#C2410C] text-white border-[#C2410C]'
                    : 'bg-white text-[#1C1917] border-[#E6E4DD]'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                聽發音
              </button>
            </div>

            <div className="p-6 sm:p-8 text-center">
              <p className="text-xs text-[#78716C]">用你熟悉嘅平假名讀出呢組片假名：</p>
              <div className="text-3xl sm:text-5xl font-bold tracking-wider text-[#1C1917] my-4">
                {currentStep.item.katakana}
              </div>

              {(state.settings.showFurigana || state.settings.showRomaji) && (
                <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-[#F8F7F4] border border-[#E6E4DD] px-4 py-1.5 rounded-full text-xs sm:text-sm mb-5">
                  {state.settings.showFurigana && (
                    <span className="font-bold text-[#1C1917]">
                      平假名：{currentStep.item.hiragana}
                    </span>
                  )}
                  {state.settings.showFurigana && state.settings.showRomaji && (
                    <span className="text-[#D6D3D1]">|</span>
                  )}
                  {state.settings.showRomaji && (
                    <span className="text-[#57534E] font-mono">
                      {currentStep.item.romaji}（粵音近似：{currentStep.item.cantonese}）
                    </span>
                  )}
                </div>
              )}

              {!dailySession.expanded ? (
                <div className="pt-1">
                  <button
                    onClick={() =>
                      setDailySession((prev) => (prev ? { ...prev, expanded: true } : null))
                    }
                    className="inline-flex items-center gap-2 bg-[#292524] hover:bg-[#1C1917] text-white text-sm font-semibold px-6 py-3 rounded-xl cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4" />
                    翻開意思・字形聯想＆真實餐牌例句
                  </button>
                </div>
              ) : (
                <div className="text-left bg-[#F8F7F4] border border-[#E6E4DD] rounded-2xl p-4 sm:p-5 space-y-3 mt-1">
                  <div>
                    <span className="text-[11px] text-[#78716C] block">中文意思</span>
                    <span className="text-lg sm:text-xl font-bold text-[#C2410C]">
                      {currentStep.item.meaning}
                    </span>
                  </div>
                  <div className="bg-white border border-[#E6E4DD] rounded-xl p-3.5">
                    <span className="text-xs font-bold text-[#1C1917] block mb-1">
                      廣東話字形聯想記憶法：
                    </span>
                    <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                      {currentStep.item.mnemonic}
                    </p>
                  </div>
                  <div className="bg-white border border-[#E6E4DD] rounded-xl p-3.5">
                    <span className="text-[11px] text-[#78716C] block">真實日本餐牌／告示例句：</span>
                    <p className="font-bold text-[#1C1917] text-sm sm:text-base mt-0.5">
                      {currentStep.item.menuExample}
                    </p>
                    <p className="text-xs text-[#57534E] mt-0.5">{currentStep.item.menuMeaning}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-[#F8F7F4] px-4 sm:px-6 py-3.5 border-t border-[#E6E4DD]">
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'hard', label: '未熟', sub: '放入待溫習' },
                  { id: 'good', label: '有印象', sub: '聽日再溫' },
                  { id: 'easy', label: '秒識 ✓', sub: '已掌握' }
                ].map((btn) => (
                  <button
                    key={btn.id}
                    onClick={() => handleDailyRateKatakana(currentStep.item.id, btn.id)}
                    className="py-2.5 rounded-xl border bg-white hover:bg-[#F5F5F4] text-[#1C1917] border-[#E6E4DD] text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    {btn.label}
                    <span className="block text-[10px] font-normal text-[#78716C] mt-0.5">
                      {btn.sub}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : currentStep.kind === 'phrase' ? (
          <div className="bg-white border border-[#E6E4DD] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="border-b border-[#E6E4DD] pb-3">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className={CHARCOAL_TAG}>Month {currentStep.item.stage}</span>
                <span className={STONE_TAG}>{currentStep.item.kanjiClue}</span>
              </div>
              <h3 className="font-bold text-[#1C1917] text-base">
                {currentStep.item.situation}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className={STONE_TAG}>Lv.1 單字急救</span>
                  <button
                    onClick={() =>
                      playJapanese(currentStep.item.lv1.jp, `daily-lv1-${currentStep.item.id}`)
                    }
                    aria-label="播放 Lv.1 發音"
                    className="p-1.5 rounded-full border bg-white text-[#1C1917] border-[#E6E4DD] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                {state.settings.showFurigana && (
                  <p className="text-xs text-[#57534E]">{currentStep.item.lv1.furi}</p>
                )}
                <p className="text-base sm:text-lg font-bold text-[#1C1917] mt-0.5">
                  {currentStep.item.lv1.jp}
                </p>
                <p className="text-xs text-[#57534E] mt-2 pt-2 border-t border-[#E6E4DD]">
                  {currentStep.item.lv1.meaning}
                </p>
              </div>

              <div className="bg-white border border-[#292524]/30 rounded-xl p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className={CHARCOAL_TAG}>Lv.2 萬能禮貌單句</span>
                  <button
                    onClick={() =>
                      playJapanese(currentStep.item.lv2.jp, `daily-lv2-${currentStep.item.id}`)
                    }
                    aria-label="播放 Lv.2 發音"
                    className="p-1.5 rounded-full border bg-[#F8F7F4] text-[#1C1917] border-[#E6E4DD] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                {state.settings.showFurigana && (
                  <p className="text-xs text-[#57534E]">{currentStep.item.lv2.furi}</p>
                )}
                <p className="text-base sm:text-lg font-bold text-[#1C1917] mt-0.5">
                  {currentStep.item.lv2.jp}
                </p>
                <p className="text-xs font-semibold text-[#C2410C] mt-2 pt-2 border-t border-[#E6E4DD]">
                  {currentStep.item.lv2.meaning}
                </p>
              </div>
            </div>

            <div className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl px-3.5 py-2.5 text-xs text-[#57534E]">
              <span className="font-bold text-[#1C1917] mr-1.5">現場貼士：</span>
              {currentStep.item.tip}
            </div>

            <button
              onClick={() => handleDailyCompletePhrase(currentStep.item.id)}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#C2410C] hover:opacity-95 text-white text-sm font-bold py-3 rounded-xl cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {dailySession.idx + 1 >= totalSteps ? '已掌握・完成今日修行' : '已掌握・下一步'}
            </button>
          </div>
        ) : (
          <div className="bg-white border border-[#E6E4DD] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-3">
              <span className={CHARCOAL_TAG}>
                {currentStep.item.type === 'roleplay'
                  ? '🗣️ 店員對話 Roleplay'
                  : '📟 實景餐牌／食券機'}
              </span>
              <span className={STONE_TAG}>Lv.{currentStep.item.stage}</span>
            </div>

            {currentStep.item.type === 'roleplay' ? (
              <div className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#57534E]">
                    {currentStep.item.staffRole}
                  </span>
                  <button
                    onClick={() =>
                      playJapanese(currentStep.item.staffJp, `daily-quiz-${currentStep.item.id}`)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-white text-[#1C1917] border-[#E6E4DD] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> 聽店員發音
                  </button>
                </div>
                <p className="text-base sm:text-lg font-bold text-[#1C1917]">
                  「{currentStep.item.staffJp}」
                </p>
              </div>
            ) : (
              <div className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl p-4 space-y-2.5">
                <span className="text-xs font-bold text-[#1C1917] block">
                  {currentStep.item.boardTitle}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentStep.item.boardRows.map((row) => (
                    <div
                      key={row.tag}
                      className="bg-white border border-[#E6E4DD] rounded-lg p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className={CHARCOAL_TAG}>{row.tag}</span>
                        <p className="text-xs sm:text-sm font-bold text-[#1C1917] mt-1">
                          {row.title}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#57534E] shrink-0">{row.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-l-2 border-[#C2410C] bg-[#F8F7F4] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#1C1917]">
              {currentStep.item.question}
            </div>

            <div className="space-y-2.5">
              {currentStep.item.options.map((opt) => {
                const isPicked = dailySession.pickedOptionId === opt.id;
                let borderStyle = 'bg-white hover:bg-[#F8F7F4] border-[#E6E4DD]';
                if (dailySession.pickedOptionId) {
                  if (opt.isCorrect) {
                    borderStyle = 'bg-[#FFF7ED] border-[#C2410C] ring-1 ring-[#C2410C]';
                  } else if (isPicked) {
                    borderStyle = 'bg-[#F5F5F4] border-[#292524]';
                  } else {
                    borderStyle = 'bg-white opacity-60 border-[#E6E4DD]';
                  }
                }
                return (
                  <div
                    key={opt.id}
                    onClick={() => handleDailyAnswerQuiz(currentStep.item, opt)}
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${borderStyle}`}
                  >
                    <div>
                      <span className={CHARCOAL_TAG}>{opt.id}</span>
                      <p className="text-sm sm:text-base font-bold text-[#1C1917] mt-1">
                        {opt.text}
                      </p>
                    </div>
                    {dailySession.pickedOptionId && opt.isCorrect && (
                      <Check className="w-5 h-5 text-[#C2410C] shrink-0" />
                    )}
                    {isPicked && !opt.isCorrect && (
                      <X className="w-5 h-5 text-[#1C1917] shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>

            {dailySession.pickedOptionId && (
              <div className="bg-[#F8F7F4] border border-[#E6E4DD] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-[#1C1917] leading-relaxed flex-1">
                  <span className="font-bold text-[#C2410C] mr-1.5">廣東話實戰解析：</span>
                  {currentStep.item.explanation}
                </p>
                <button
                  onClick={() => advanceDailyStep()}
                  className="inline-flex items-center gap-1.5 bg-[#C2410C] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shrink-0"
                >
                  {dailySession.idx + 1 >= totalSteps ? '完成今日修行' : '下一題'}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const navItems = [
    { id: 'home', label: '首頁', deskLabel: '首頁・今日修行', icon: Home },
    { id: 'katakana', label: '片假名', deskLabel: '片假名破冰館', icon: Layers },
    { id: 'phrases', label: '會話', deskLabel: '餐廳＆旅行會話', icon: Utensils },
    {
      id: 'quiz',
      label: '測試',
      deskLabel: '實景測試＆錯題',
      icon: MessageSquare,
      dot: state.mistakeIds.length > 0
    },
    { id: 'settings', label: '設定', deskLabel: '90日路線＆設定', icon: Calendar }
  ];

  const renderActiveContent = () => {
    switch (activeTab) {
      case 'daily':
        return renderDailySession();
      case 'home':
        return renderHomeTab();
      case 'katakana':
        return renderKatakanaTab();
      case 'phrases':
        return renderPhrasesTab();
      case 'quiz':
        return renderQuizTab();
      case 'settings':
        return renderSettingsTab();
      default:
        return renderHomeTab();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1C1917] flex flex-col font-sans">
      <header className="bg-white border-b border-[#E6E4DD] px-3 sm:px-5 py-2.5 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-[#C2410C] text-white text-[11px] font-bold px-2 py-0.5 rounded">
              TabiMeshi
            </span>
            <h1 className="text-xs sm:text-sm font-bold text-[#1C1917]">
              旅食アニ日語
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => updateSetting('showFurigana', !state.settings.showFurigana)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                state.settings.showFurigana
                  ? 'bg-[#292524] text-white border-[#292524]'
                  : 'bg-[#F8F7F4] text-[#57534E] border-[#E6E4DD]'
              }`}
            >
              {state.settings.showFurigana ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              あ 平假名注音
            </button>

            <button
              onClick={() => updateSetting('showRomaji', !state.settings.showRomaji)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                state.settings.showRomaji
                  ? 'bg-[#292524] text-white border-[#292524]'
                  : 'bg-[#F8F7F4] text-[#57534E] border-[#E6E4DD]'
              }`}
            >
              A 拼音輔助
            </button>

            <button
              onClick={() => updateSetting('slowAudio', !state.settings.slowAudio)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                state.settings.slowAudio
                  ? 'bg-[#C2410C] text-white border-[#C2410C]'
                  : 'bg-[#F8F7F4] text-[#57534E] border-[#E6E4DD]'
              }`}
            >
              {state.settings.slowAudio ? '0.8x 慢速' : '1.0x 正常'}
            </button>

            <div className="flex items-center bg-[#F8F7F4] p-0.5 rounded-xl border border-[#E6E4DD]">
              <button
                onClick={() => setViewportMode('mobile')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewportMode === 'mobile'
                    ? 'bg-[#C2410C] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                手機視角
              </button>
              <button
                onClick={() => setViewportMode('desktop')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewportMode === 'desktop'
                    ? 'bg-[#C2410C] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                網頁視角
              </button>
            </div>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-20 sm:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 bg-[#1C1917] text-white rounded-2xl p-4 shadow-lg border border-[#292524]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#FDBA74]">{toast.title}</p>
              {toast.detail && (
                <p className="text-xs text-[#E7E5E4] mt-1 leading-relaxed">{toast.detail}</p>
              )}
            </div>
            <button
              onClick={() => setToast(null)}
              className="text-[#A8A29E] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 py-5 px-3 sm:px-6 flex justify-center items-start">
        {viewportMode === 'mobile' ? (
          <div className="w-full max-w-[430px] bg-[#F8F7F4] rounded-[2.25rem] border-[6px] border-[#1C1917] shadow-lg overflow-hidden flex flex-col min-h-[740px] max-h-[840px]">
            <div className="bg-white border-b border-[#E6E4DD] px-5 pt-3 pb-3 shrink-0">
              <div className="w-16 h-1 bg-[#E7E5E4] rounded-full mx-auto mb-2.5" />
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-[#1C1917] block leading-none">
                    旅食アニ日語
                  </span>
                  <span className="text-[10px] text-[#78716C]">
                    Day {state.currentDay}/{COURSE_DAYS} ・ 解讀力 {comprehensionPercent}%
                  </span>
                </div>
                <span className={VERMILION_TAG}>
                  <Flame className="w-3.5 h-3.5 text-[#C2410C]" />
                  {state.streak}日
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">{renderActiveContent()}</div>

            <nav className="bg-white border-t border-[#E6E4DD] px-1.5 py-2 shrink-0 grid grid-cols-5 gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex flex-col items-center justify-center py-1.5 rounded-xl relative cursor-pointer ${
                      active ? 'text-[#C2410C] font-bold' : 'text-[#78716C] hover:text-[#1C1917]'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-0.5" />
                    <span className="text-[10px]">{item.label}</span>
                    {item.dot && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C] absolute top-1.5 right-4" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        ) : (
          <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-12 gap-6 items-start pb-16 md:pb-6">
            <aside className="hidden md:flex md:col-span-3 bg-white border border-[#E6E4DD] rounded-2xl p-4 flex-col justify-between sticky top-20">
              <div>
                <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[#E6E4DD]">
                  <div className="w-9 h-9 rounded-xl bg-[#1C1917] text-white font-bold flex items-center justify-center text-sm">
                    食
                  </div>
                  <div>
                    <h2 className="font-bold text-[#1C1917] text-sm">旅食アニ日語</h2>
                    <span className="text-[11px] text-[#78716C]">90日餐廳＆動漫實戰</span>
                  </div>
                </div>

                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs lg:text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#292524] text-white font-bold'
                            : 'text-[#57534E] hover:bg-[#F8F7F4] hover:text-[#1C1917]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 ${active ? 'text-[#C2410C]' : 'text-[#78716C]'}`}
                          />
                          {item.deskLabel}
                        </span>
                        {item.dot && <span className="w-2 h-2 rounded-full bg-[#C2410C]" />}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E6E4DD] bg-[#F8F7F4] rounded-xl p-3.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>實景解讀進度</span>
                  <span className="text-[#C2410C]">{comprehensionPercent}% / 50%+</span>
                </div>
                <div className="w-full h-1.5 bg-[#E7E5E4] rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-[#C2410C] rounded-full"
                    style={{ width: `${Math.min(100, comprehensionPercent)}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#78716C] mt-2 leading-relaxed">
                  所有進度與錯題已自動儲存於本機瀏覽器。
                </p>
              </div>
            </aside>

            <section className="md:col-span-9">{renderActiveContent()}</section>

            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#E6E4DD] px-2 py-2 grid grid-cols-5 gap-1 z-30">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex flex-col items-center justify-center py-1 rounded-xl relative cursor-pointer ${
                      active ? 'text-[#C2410C] font-bold' : 'text-[#78716C]'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-0.5" />
                    <span className="text-[10px]">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </main>
    </div>
  );
}