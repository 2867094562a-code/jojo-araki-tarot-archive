import type { CharacterEntry, Camp, StatGrade, EggConfig } from './characters'
import {STILLS34} from './stills34'

type Profile = {
  id:string; name:string; jp:string; en:string; camp:Camp; label:string
  stand:[string,string,string,string?]; color:[string,string,string]
  stats:string; ability:string; bio:string; scenes:string[]
  cue:string; hint:string; sound:string; line:[string,string]; speaker?:string
}
// Stand parameters read clockwise from destructive power. Variant forms are named explicitly.
// Reference: https://jojowiki.com/Stand_Eyecatches
const cast:Profile[] = [
  {id:'josuke_p4',name:'东方仗助',jp:'東方 仗助',en:'JOSUKE HIGASHIKATA',camp:'crusaders',label:'杜王町的守护者',
    stand:['疯狂钻石','クレイジー・ダイヤモンド','CRAZY DIAMOND','crazy_diamond'],color:['#b71360','#7528a5','#ffaace'],
    stats:'AADBBC',ability:'让破碎的物体沿原来的轨迹拼回去。仗助能治好别人，却无法用这一拳治好自己。',
    bio:'把头发梳成救命恩人的样子，是仗助从小坚持的事。杜王町的街坊遇上麻烦，他也总是第一个冲出去。',scenes:['在虹村宅救下刚刚交手的亿泰','追着吉良留下的手找到鞋店'],
    cue:'疯狂钻石 · 复原',hint:'拳头直冲镜头，疯狂钻石会修好你眼前碎裂的玻璃。',sound:'ドラララ',line:['你也没必要死吧。','何も死ぬこたあねえ。']},
  {id:'koichi',name:'广濑康一',jp:'広瀬 康一',en:'KOICHI HIROSE',camp:'crusaders',label:'声音的使者',
    stand:['回音 ACT1','エコーズ ACT1','ECHOES ACT 1','echoes'],color:['#12634e','#096f96','#8be9b3'],
    stats:'EEBBCA',ability:'把声音写到目标身上，让它反复响起。一声巨响能震慑敌人，一句轻声的请求也能传到家人心里。',
    bio:'骑新车出门的早晨，康一落进了玉美的圈套。直到妈妈和姐姐也被锁住，他才第一次听见蛋壳破裂的声音。',scenes:['回音破壳，呼唤妈妈相信自己','从 ACT1 的声音走向 ACT3 的重力'],
    cue:'回音 · 相信我',hint:'点立绘唤醒回音，再点一次切回原来的发型。',sound:'信じて',line:['相信我，妈妈！','僕を信じて、母さん！']},
  {id:'okuyasu',name:'虹村亿泰',jp:'虹村 億泰',en:'OKUYASU NIJIMURA',camp:'crusaders',label:'虹村家的弟弟',
    stand:['轰炸空间','ザ・ハンド','THE HAND','the_hand'],color:['#1747a7','#4152b7','#8fccff'],
    stats:'BBDCCC',ability:'右手划过的空间会消失，两侧随之接合。亿泰只需一挥手，就能把远处的人拉到眼前。',
    bio:'他曾经习惯等大哥拿主意。仗助救下他之后，这个爱吃、讲义气的男孩有了每天一起上学的朋友。',scenes:['初遇仗助，削去校门旁的空间','在意大利餐厅喝下托尼欧的水'],
    cue:'轰炸空间 · 削去',hint:'右手从你眼前掠过，削掉一段视野，两侧随即合拢。',sound:'ガオン',line:['我想知道你为什么救我。','なぜ俺を助けたのか聞きてえ。']},
  {id:'keicho',name:'虹村形兆',jp:'虹村 形兆',en:'KEICHO NIJIMURA',camp:'villain',label:'虹村家的哥哥',
    stand:['极恶中队','バッド・カンパニー','BAD COMPANY','bad_company'],color:['#75402e','#315255','#ffd077'],
    stats:'BBCBCC',ability:'指挥由步兵、坦克和直升机组成的微型部队。队员能分头围堵、设伏，再接受同一道命令齐射。',
    bio:'父亲的异变让形兆拿起弓箭。他把杜王町变成了寻找替身使者的猎场，始终没能把弟弟当成一个可以舍弃的士兵。',scenes:['在虹村宅楼上布下火力网','把亿泰推离带电的电线'],
    cue:'极恶中队 · 齐射',hint:'三排士兵冲你齐射，在玻璃上留下弹痕。',sound:'撃てッ',line:['全体，开火！','全体、撃てッ！']},
  {id:'tamami',name:'小林玉美',jp:'小林 玉美',en:'TAMAMI KOBAYASHI',camp:'villain',label:'心锁的敲诈者',
    stand:['心锁','ザ・ロック','THE LOCK','the_lock'],color:['#933959','#642c82','#e6b1f7'],
    stats:'EEAAEE',ability:'一旦目标产生内疚，胸口就会出现一把锁。罪恶感越深，锁越重。看破骗局、消除内疚就能开锁。',
    bio:'一只布袋、一辆自行车、一张调过包的收据。玉美拿别人的善意当筹码，却没料到康一会当着家人的面站出来。',scenes:['在路上放下装着玩偶的布袋','在广濑家索要五十万日元'],
    cue:'心锁 · 负罪之重',hint:'四角的锁链朝你合拢。再点一次，弹开锁闩。',sound:'ガチン',line:['罪恶感越强，这把锁就越大。','罪悪感が大きければ大きいほど、錠前はでかくなる。']},
  {id:'tonio',name:'托尼欧·托拉萨迪',jp:'トニオ・トラサルディー',en:'TONIO TRUSSARDI',camp:'ally',label:'杜王町的意大利主厨',
    stand:['珍珠果酱','パール・ジャム','PEARL JAM','pearl_jam'],color:['#ab3222','#107563','#fed07b'],
    stats:'ECBAEC',ability:'珍珠果酱混在料理里，随食物进入客人体内。托尼欧先判断身体哪里不舒服，再挑选能让替身对症起效的食材。',
    bio:'托尼欧周游世界学做菜，来到杜王町后，开了一家没有菜单的餐厅。亿泰的第一道菜只是一杯清水，喝完却流了满桌眼泪。',scenes:['看过亿泰的手掌，开出当天的菜单','举着菜刀拦下仗助，递给他一块肥皂'],
    cue:'珍珠果酱 · 请用餐',hint:'主厨把意面送到你面前。再点一下，尝尝今天的甜点。',sound:'ンまぁい',line:['这就是我活着的意义，也是我全部的心愿。','それが私の生きがいです。私の望むすべてです。']},
  {id:'akira',name:'音石明',jp:'音石 明',en:'AKIRA OTOISHI',camp:'villain',label:'电吉他手',
    stand:['辛红辣椒','レッド・ホット・チリ・ペッパー','RED HOT CHILI PEPPER','red_hot_chili_pepper'],color:['#532488','#bd3a56','#ffe34e'],
    stats:'AAAACA',ability:'辛红辣椒能沿电线移动，也能把接触到的人和物拖进电网。吸收的电力越多，它的拳头就越重。一旦落进海里，电力就会向四周散去。',
    bio:'十九岁的音石明把想说的话弹进吉他里。他一直藏在杜王町的电网背后，直到能用念写找到他的乔瑟夫即将抵达港口。',scenes:['藏进摩托车电瓶，偷听承太郎一行人的计划','在杜王港抽走全镇电力，迎战疯狂钻石'],
    cue:'辛红辣椒 · 全镇停电',hint:'拨弦让全镇停电。再点屏幕，把下一道闪电引到指尖。',sound:'バチッ',line:['对付你的「疯狂钻石」，我只用这根小指。','おまえの「クレイジー・ダイヤモンド」に対しては、この小指だけしか使わん。']},
  {id:'rohan',name:'岸边露伴',jp:'岸辺 露伴',en:'ROHAN KISHIBE',camp:'ally',label:'漫画家',
    stand:['天堂之门','ヘブンズ・ドアー',"HEAVEN’S DOOR",'heavens_door'],color:['#006f60','#672874','#afe469'],
    stats:'DBBBCA',ability:'把人的经历翻成可以阅读的书页。写在书页上的命令也会限制对方的行动。',
    bio:'露伴为了让笔下的故事足够真实，愿意亲自闯进危险的传闻。他的好奇心经常比警觉更快一步。',scenes:['邀请康一和间田进工作室','在回头小巷追寻儿时的记忆'],
    cue:'天堂之门 · 翻页',hint:'露伴会翻开你的读者档案。再点一次，看看他写了什么。',sound:'ドサッ',line:['天堂之门！','ヘブンズ・ドアーッ！']},
  {id:'yukako',name:'山岸由花子',jp:'山岸 由花子',en:'YUKAKO YAMAGISHI',camp:'ally',label:'长发的少女',
    stand:['爱之豪华','ラブ・デラックス','LOVE DELUXE'],color:['#662184','#b53178','#d5afff'],
    stats:'BBCAEB',ability:'头发能随意延长、缠绕和操纵物体，也能植入目标头发中，从远处控制对方。',
    bio:'她对康一的好感一度变成了可怕的执念。后来她把改变自己的愿望交给灰姑娘美容院，最终还是要自己作出选择。',scenes:['在海边别墅给康一出题','向辻彩寻求改变面容的方法'],
    cue:'长发 · 缠绕',hint:'点击立绘，发丝沿着画面边缘交错收紧。',sound:'シュルル',line:['我满脑子想的都是康一同学。','康一くんのことばかり考えているわ。']},
  {id:'shigechi',name:'矢安宫重清',jp:'矢安宮 重清',en:'SHIGEKI YANGU',camp:'ally',label:'重清',
    stand:['收成者','ハーヴェスト','HARVEST','harvest'],color:['#8c4a16','#913d28','#ffd462'],
    stats:'EBAAEC',ability:'数百只小型替身散布在城里，把符合要求的东西带回来。硬币、兑奖券，甚至一枚纽扣，都能被它们找到。',
    bio:'重清喜欢在街上收集人们遗忘的零钱。午餐袋被拿错的那一天，他拼尽最后的力气传出了一个关键线索。',scenes:['和仗助、亿泰一起搜集兑奖券','把从吉良衣服上扯下的纽扣送到仗助手里'],
    cue:'收成者 · 寻宝',hint:'小队来捡你眼前的零钱了。再点一次，看看它们一共拿走了多少。',sound:'ザクザク',line:['还是第一次有人这么夸我！','初めてだ、そんなこと言われたの！']},
  {id:'jotaro_p4',name:'空条承太郎',jp:'空条 承太郎',en:'JOTARO KUJO · 1999',camp:'ally',label:'海洋学者',
    stand:['白金之星','スタープラチナ','STAR PLATINUM','star_platinum_p4'],color:['#234675','#176b83','#b5e9ef'],
    stats:'AACAAA',ability:'近距离的精确动作和爆发力，加上短暂的时间停止，给了他在险境中改变局面的机会。',
    bio:'1999 年，承太郎带着一张照片来到杜王町，寻找从未谋面的舅舅。他也成了仗助这一代人追查弓箭和吉良的同伴。',scenes:['在车站附近见到年轻的舅舅','和康一追踪穿心攻击'],
    cue:'白金之星 · 瞬停',hint:'拳头在你眼前凝固，时间恢复后才会击中屏幕。',sound:'オラッ',line:['真是够了。','やれやれ。']},
  {id:'kira_p4',name:'吉良吉影',jp:'吉良 吉影',en:'YOSHIKAGE KIRA',camp:'villain',label:'潜伏的上班族',
    stand:['杀手皇后','キラークイーン','KILLER QUEEN','killer_queen'],color:['#833f9b','#a62870','#eda8d3'],
    stats:'ABDBBA',ability:'能把接触的物体变成炸弹。穿心攻击会追踪热源，败者食尘则能让一段时间反复上演。',
    bio:'吉良把领带打理得一丝不苟，午休总去熟悉的面包店。两只相似的纸袋让他苦心经营的日常出现了裂缝。',scenes:['三明治袋和重清的午餐互换','在杜王町的清晨发动败者食尘'],
    cue:'杀手皇后 · 引爆',hint:'点一下设下炸弹，倒计时结束前再点可以提前引爆。',sound:'カチッ',line:['我的名字叫吉良吉影。','わたしの名は吉良吉影。']},
  {id:'bug_eaten',name:'虫蛀',jp:'虫喰い',en:'BUG-EATEN',camp:'villain',label:'缺耳的田鼠',
    stand:['捕鼠器','ラット','RATT','ratt'],color:['#295138','#7d372d','#cfe469'],
    stats:'BCDBEC',ability:'三脚炮台发射带毒的针。即使让替身接住，毒液仍会熔化本体的血肉。虫蛀还会借岩壁反弹毒针，从死角击中目标。',
    bio:'仗助解决了农舍里的老鼠，承太郎却说还有一只。回放河边的录像时，他们发现镜头里的老鼠耳朵缺了一角。承太郎给它取名「虫蛀」。',
    scenes:['挪动捕鼠夹，引仗助弯腰查看','算准承太郎闪避的方向，借岩石反弹毒针'],
    cue:'捕鼠器 · 毒针狙击',hint:'炮口会对准你。再点屏幕，让毒针从侧面反弹到你点的位置。',sound:'バシュッ',
    speaker:'空条承太郎',line:['接下来就叫这家伙『虫蛀』好了。','今からこいつを「虫喰い」と呼ぼう。']},
]

export const MORIOH:CharacterEntry[] = cast.map((p,i)=>{
 const [name,jpName,enName,standSvgId]=p.stand
 const [power,speed,range,stamina,precision,potential]=p.stats.split('') as StatGrade[]
 const [quote,quoteJp]=p.line
 const voiceSrc='./voices/p4_'+p.id+'.mp3'
 return {
   id:p.id, svgId:p.id, name:p.name, jpName:p.jp,enName:p.en,part:4,partTitle:'不灭钻石',camp:p.camp,campLabel:p.label,
   tarotNumeral:'DIU · '+String(i+1).padStart(2,'0'),tarotName:enName,roleBadge:p.label,
   accentColor:p.color[0],secondaryColor:p.color[1],cardTint:p.color[2],paletteShiftFilter:'hue-rotate(56deg) saturate(1.13)',katakana:p.sound,
   bio:p.bio,famousScenes:p.scenes,quote,quoteJp,quotes:[{zh:quote,jp:quoteJp,voiceSrc,speaker:p.speaker}],animeStills:STILLS34[p.id]??[],
   stand:{name,jpName,enName,standSvgId,tarotOrGod:p.label,abilitySummary:p.ability,stats:{power,speed,range,stamina,precision,potential}},
   easterEgg:{type:'signature',buttonLabel:p.cue,hint:p.hint}
 }
})

export const ADDITIONAL_EGGS: Record<string,EggConfig> = Object.fromEntries([
 ['erina','艾莉娜 · 河畔清流','轻点画面，让花瓣随着水波向外漂流。'],
 ['bruford','黑骑士 · 头发剑','长发牵引剑刃横扫而来，在玻璃上留下一道裂缝。'],
 ['tarkus','双首龙 · 锁链','点击收紧铁链，再次点击打破枷锁。'],
 ['suzi_q','丝吉Q · 远方来信','接住寄给你的明信片，再点一下，集齐三座城市的邮戳。'],
 ['santana','桑塔纳 · 肋骨刀刃','肋骨从两侧合拢，再点一次就能撑开包围。'],
 ['holly','荷莉 · 荆棘蔷薇','荆棘从视野四周攀来，花朵沿着藤蔓绽放。'],
 ['empress','女帝 · 寄生','连续点击喂养女帝。第六次，寄生会占据你的视野。']
].map(([id,buttonLabel,hint])=>[id,{type:'signature',buttonLabel,hint}]))
