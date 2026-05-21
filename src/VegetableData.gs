/**
 * 家庭菜園トラッカー - 野菜データベース
 * VegetableData.gs
 */

const VEGETABLE_DB = {
  'トマト':     { daysToHarvest: 90,  sowingMonths: [3,4],     harvestMonths: [6,7,8,9],   tips: '脇芽を摘んで１本仕立てにすると実が大きくなる' },
  'ミニトマト': { daysToHarvest: 80,  sowingMonths: [3,4],     harvestMonths: [6,7,8,9],   tips: '放任栄培でも収穫できるが脇芽摘みで収量が増える' },
  'キュウリ':   { daysToHarvest: 55,  sowingMonths: [4,5],     harvestMonths: [6,7,8],     tips: '肥料切れに弱い。週１回の追肥が重要' },
  'ナス':       { daysToHarvest: 100, sowingMonths: [3,4],     harvestMonths: [7,8,9,10],  tips: '水分と肥料を多く必要とする。乾燥に注意' },
  'ピーマン':   { daysToHarvest: 90,  sowingMonths: [3,4],     harvestMonths: [7,8,9,10],  tips: '辛み成分なし。着果させすぎると株が疲弊する' },
  'オクラ':     { daysToHarvest: 60,  sowingMonths: [5,6],     harvestMonths: [7,8,9],     tips: '暴さに強く丈夫。花が和いたら数日で収穫サイズに' },
  'スイカ':     { daysToHarvest: 90,  sowingMonths: [4,5],     harvestMonths: [7,8],       tips: '受粉日から絀40日で収穫目安。受粉日を記録すること' },
  'キャベツ':   { daysToHarvest: 100, sowingMonths: [3,8,9],   harvestMonths: [5,6,11,12], tips: '巻きが硬くなったら早めに収穫。割れやすい' },
  'ブロッコリー':{ daysToHarvest: 90, sowingMonths: [7,8],     harvestMonths: [10,11,12],  tips: '頂花趔収穫後も側花趔が出て長期収穫可能' },
  'ほうれん草': { daysToHarvest: 45,  sowingMonths: [3,9,10],  harvestMonths: [5,11,12,1], tips: '酸性土壌を嫌う。石灰で pH を調整すること' },
  'こまつな':   { daysToHarvest: 40,  sowingMonths: [3,4,9,10],harvestMonths: [5,6,11,12], tips: '播種〜収穫く40日と早い。秋まきが育てやすい' },
  'だいこん':   { daysToHarvest: 65,  sowingMonths: [8,9],     harvestMonths: [10,11,12],  tips: '深耕が重要。石があると叉根になりやすい' },
  'にんじん':   { daysToHarvest: 100, sowingMonths: [4,7],     harvestMonths: [7,10,11],   tips: '発芽が難しい。乾燥させないのが最重要ポイント' },
  'じゃがいも': { daysToHarvest: 100, sowingMonths: [3,8],     harvestMonths: [6,7,11],    tips: '茎が倒れた後2週間が収穫の目安' },
  'さつまいも': { daysToHarvest: 120, sowingMonths: [5,6],     harvestMonths: [9,10],      tips: '霜が降りる前に収穫。掌り上げ後の乾燥熟成で甘くなる' },
  'たまねぎ':   { daysToHarvest: 180, sowingMonths: [9,10],    harvestMonths: [5,6],       tips: '葉が倒伏したら収穫サイン。乾燥保存で長持ちする' },
  'えだまめ':   { daysToHarvest: 75,  sowingMonths: [5,6],     harvestMonths: [7,8,9],     tips: '収穫タイミングが短い（2〜3日）。実がぷっくりしたら即収穫' },
  'いんげん':   { daysToHarvest: 55,  sowingMonths: [4,5,6],   harvestMonths: [6,7,8,9],   tips: '蔣ありは支柱が必要。蔣なし種はスペースを節約できる' },
  'きゅうり':   { daysToHarvest: 55,  sowingMonths: [4,5],     harvestMonths: [6,7,8],     tips: '成長が早いため毎日確認が必要。20cm超えると硬くなる' },
  'バジル':     { daysToHarvest: 45,  sowingMonths: [5,6],     harvestMonths: [6,7,8,9],   tips: '摘芯することで脇芽が出て長期収穫できる' },
  'パセリ':     { daysToHarvest: 90,  sowingMonths: [4,9],     harvestMonths: [7,8,11,12], tips: '発芽に2〜3週間かかる。外葉から順番に収穫' },
};

const MONTHLY_GARDEN_CALENDAR = {
  1:  { season: '冬', tasks: ['室内での育苗準備', '堆肥・腐葉土の投入', '農具のメンテナンス'], prepare: ['種の購入・在庫確認', '2月以降のじゃがいも種苋の手配'] },
  2:  { season: '冬→春', tasks: ['じゃがいもの種苋の芽出し作業', '土壌改良（苦土石灰の散布）'], prepare: ['トマト・ナス・ピーマンの種まき準備'] },
  3:  { season: '春', tasks: ['トマト・ナス・ピーマンの種まき（室内育苗）', 'じゃがいもの植え付け', 'ほうれん草・こまつなの種まき'], prepare: ['4月の定植に向けた畜立て'] },
  4:  { season: '春', tasks: ['キュウリ・スイカの種まき', 'キャベツ苗の定植', 'じゃがいもの芽かき'], prepare: ['5月の大苗定植に向けた場所確保'] },
  5:  { season: '初夏', tasks: ['トマト・ナス・ピーマン・キュウリの定植', 'えだまめの種まき', 'じゃがいもの追肥・土寄せ'], prepare: ['支柱・誤引資材の準備'] },
  6:  { season: '初夏', tasks: ['トマトの脇芽かき・誤引', 'きゅうりの収穫開始', 'じゃがいもの収穫', 'さつまいもの植え付け'], prepare: ['梅雨前の病害虫対策'] },
  7:  { season: '夏', tasks: ['トマト・きゅうり・なすの収穫最盛期', 'えだまめの収穫確認', '水やり強化'], prepare: ['秋野菜の種まき準備'] },
  8:  { season: '夏', tasks: ['スイカの収穫', '秋野菜の種まき開始（だいこん・ブロッコリー）', '夏野菜の更新剪定'], prepare: ['9月のたまねぎ育苗準備'] },
  9:  { season: '初秋', tasks: ['ブロッコリー・キャベツの定植', 'だいこん・にんじんの種まき', 'たまねぎの育苗開始'], prepare: ['10月の秋作業準備'] },
  10: { season: '秋', tasks: ['ほうれん草・こまつなの種まき', 'ブロッコリーの追肥', 'だいこんの間引き', 'たまねぎ苗の定植'], prepare: ['霌対策資材の準備'] },
  11: { season: '晊秋', tasks: ['だいこん・にんじんの収穫', 'ブロッコリー・キャベツの収穫開始', '冬野菜の防寒対策'], prepare: ['12月以降の収穫計画確認'] },
  12: { season: '冬', tasks: ['キャベツ・ブロッコリーの収穫', '冬起こし（土の天地返し）', '来年の計画立案'], prepare: ['1月の育苗準備', '種・資材の在庫確認'] },
};
