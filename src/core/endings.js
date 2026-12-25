// (25/12, turn 157) What a word with an ending means, for a child of grade 6 ("Chưa hiểu", core/explain.js): "gems" is "đá quý (số nhiều của gem)",
// "runs" after he, she, it or a name is "chạy (run, đi với he/she/it)". Whether a word is a noun or a verb is read from the words around it;
// where that is not clear the line only says how the word is made, "(dance + s)", which is true in both cases. Pure, no dictionary of its own:
// explain.js gives the meanings. Words that are not in these lists are safe too: they get the open form unless the sentence decides.

const set = (s) => new Set(s.trim().split(/\s+/));
/** Words that are only things or people in this game. */
export const NOUNS = set(`adjective adult adventure adverb ancestor app aunt baby bag bat beach bean bed bee beetle bell bike bill blade block blossom board boat bone bot bottle box boy bridge
  bunny burger bus bush button cabbage café cake camel camera candle cap caravan car card castle cat cave century chair cheek chest chicken city class clause clip clock cloud clue coat comedy comic comma
  comparison computer costume cow crate customer dancer day desk digger dinner dino dish doctor dog dolphin door dot dragon drawing dress drone duck dune earth effect egg elephant email engine envelope
  evening exam experiment fact factory fairy family farmer feather fence festival field finger flag floor flower football friday fruit garden gem ghost gift girl goat golem group guitar hall hat
  height helmet hen herb hero hill holiday home horn horse house hunter idea insect inventor island job keeper key kilometre king lake lamp language lantern laptop law lemon lesson library line lion lip log
  loom machine map market melon mistake monday month morning motorbike mountain mouth museum net nightmare number nurse owl page paper parcel part passenger path pavement peak pen pencil petal phone photo
  pickaxe picnic picture pig pillow pimple pixie player pole ponytail pool potato potion prawn preposition price prize problem programme pronoun pupil puzzle rail ribbon river road robot roof room rope rule runner
  sack salad saturday school scientist scorpion screen sea seat secret seed sentence shield ship shirt side singer skill sleeper slime snapper snowball song source soybean spirit spoon square squid stone story storm
  stranger street stroke student suitcase summer sunday sword table target task teacher teapot teenager theatre thorn thursday ticket tile toe tomato tool tour tower town toy track trader traveller treasure trip
  tuesday tunnel umbrella uncle vase vegetable verb victim video village visitor voice waiter wall war warning way website wedding wednesday week weekend window wind winter year yeti
  apple arrow bird bread brother butterfly child coin cousin crab cup eye farm forest fox friend frog hand hour letter lock minute monster mushroom nest nose sister star statue tablet tiger tree wheel wing word`);
/** Words that are only something one does. */
export const VERBS = set(`act add adore advise agree afford appear arrive ask avoid bake become begin believe belong borrow blink bring build burn buy buzz carry catch chase choose climb collect come compare count crawl
  cross cut dare decide detest dig disappear discover dislike draw drive dump earn eat enjoy expect explain explore faint feel fill find finish fix flow follow forget forgive get give glow grow haggle hang happen
  hate hear hide hit hold hop hurry hurt invent invite join keep kneel laugh learn leave lend let listen lose love make marry meet melt mend obey open pay perform pour practise prefer prepare press protect
  pull push put reach read receive recommend remember repeat ride rise run save say see sell send shake shine shoot shout sing sit sleep speak spend spin spoil stay steal suggest swim teach tell thank think throw
  touch understand wait wake want wash wear weave win wrap write zigzag solve seem share move do know describe defeat knock refuse complain announce admit cheer erupt fold swap sneeze apologise weigh juggle
  spread recycle scare float pinch hum drift bite relax feed deliver`);
/** Words with more than one use: "word:the thing/what one does/what it is like". An empty place: it is not used that way in the game. These senses win
 *  over the one meaning of the dictionary, which cannot fit both. */
export const SENSES = new Map(`answer:câu trả lời/trả lời|beat:nhịp/đánh bại|bow:cây cung; cái nơ/cúi chào|break:giờ nghỉ; chỗ vỡ/làm vỡ|building:toà nhà/|block:khối; dãy nhà/chặn, chắn|field:cánh đồng; sân (bóng)/|call:cuộc gọi/gọi|can:cái lon, cái hộp/|change:sự thay đổi/thay đổi|chat:cuộc nói chuyện/nói chuyện, nhắn tin|check:lần kiểm tra/kiểm tra|circle:hình tròn/đi vòng tròn
clap:cái vỗ tay/vỗ tay|clean:/lau, dọn sạch/sạch|clear:/dọn sạch/rõ|coach:huấn luyện viên/huấn luyện|cook:đầu bếp/nấu|cool:/làm mát/mát|copy:bản sao/chép lại|cough:tiếng ho/ho|cover:cái bìa, cái nắp/che, phủ|cry:tiếng kêu/khóc; kêu lên|dance:điệu nhảy/nhảy múa|dream:giấc mơ/mơ|dress:cái váy/mặc quần áo|drink:đồ uống/uống
drop:giọt/rơi; làm rơi|dry:/làm khô/khô|echo:tiếng vọng/vang vọng|end:phần cuối/kết thúc|exercise:bài tập/tập luyện|experience:trải nghiệm/trải qua|face:khuôn mặt/quay mặt về; đối mặt|fall:cú ngã/rơi, ngã|fight:trận đánh/chiến đấu|fire:ngọn lửa/|fit:/vừa, lọt vào|flood:trận lũ/làm ngập|forge:lò rèn/rèn|form:dạng; mẫu/tạo thành
guard:người gác/canh gác|guide:hướng dẫn viên/hướng dẫn, dẫn đường|head:cái đầu/đi về phía|heat:sức nóng/đun nóng|help:sự giúp đỡ/giúp đỡ|hook:cái móc, lưỡi câu/móc|hug:cái ôm/ôm|jump:cú nhảy/nhảy|kind:loại//tốt bụng|label:cái nhãn/dán nhãn|land:vùng đất/rơi xuống, đáp xuống|lead:/dẫn đường|lie:lời nói dối/nằm; nói dối
lift:thang máy/nâng lên|light:ngọn đèn/thắp sáng|like:/thích|live:/sống|look:/nhìn; trông (có vẻ)|mark:dấu, vết/đánh dấu|miss:/nhớ; lỡ|name:cái tên/đặt tên, gọi tên|need:nhu cầu/cần|neighbour:hàng xóm/|notice:tờ thông báo/nhận thấy|offer:lời mời, lời đề nghị/đưa mời, đề nghị|orange:quả cam/|own:/sở hữu
paint:màu vẽ, sơn/vẽ, sơn, tô màu|park:công viên/đỗ xe|pass:/đi qua; vượt qua|pick:/hái; chọn|pile:chồng, đống/chất đống|place:nơi, chỗ/đặt|plan:kế hoạch/lên kế hoạch|plant:cái cây/trồng|plate:cái đĩa; tấm giáp/|play:vở kịch/chơi|race:cuộc đua/đua|rain:cơn mưa/mưa|repair:việc sửa chữa/sửa chữa|report:bản báo cáo/báo cáo, kể lại
rest:phần còn lại; lúc nghỉ/nghỉ ngơi|result:kết quả/|return:/quay về; trả lại|ring:chiếc nhẫn; cái vòng/reo, rung chuông|rock:hòn đá/|roll:cuộn; ổ bánh/lăn|row:hàng, dãy/chèo thuyền|sail:cánh buồm/đi thuyền buồm|scratch:vết xước/gãi, cào|search:cuộc tìm kiếm/tìm kiếm|second:giây/|shade:bóng râm/che nắng|shop:cửa hàng/mua sắm
show:buổi diễn/cho xem|ski:ván trượt tuyết/trượt tuyết|slow:/đi chậm lại/chậm|smell:mùi/ngửi; có mùi|smile:nụ cười/mỉm cười|snap:/bẻ gãy; chụp|snow:/tuyết rơi|spray:bình xịt/phun, xịt nước|stack:chồng, đống/xếp chồng lên|stamp:con tem/đóng dấu; giậm chân|stand:quầy hàng/đứng|start:lúc bắt đầu/bắt đầu|step:bước chân; bậc/bước
stop:bến, điểm dừng/dừng lại|study:việc học/học|surprise:điều bất ngờ/làm ngạc nhiên|switch:công tắc/bật, tắt|take:/lấy, cầm; mất (thời gian)|talk:buổi nói chuyện/nói chuyện|taste:mùi vị/nếm; có vị|test:bài kiểm tra/thử, kiểm tra|thunder:tiếng sấm/nổi sấm|tie:cà vạt/buộc, thắt|train:tàu hoả/luyện tập|travel:chuyến đi/đi xa, du lịch|try:lần thử/thử, cố gắng
turn:lượt; chỗ rẽ/rẽ; quay, xoay|use:cách dùng/dùng|visit:chuyến thăm/đến thăm|volunteer:tình nguyện viên/làm tình nguyện|walk:cuộc đi bộ/đi bộ|warm:/làm ấm/ấm|watch:đồng hồ đeo tay/xem; canh chừng|water:nước/tưới|whisper:lời thì thầm/thì thầm|wish:điều ước/ước, chúc|work:công việc; tác phẩm/làm việc; hoạt động|worry:nỗi lo/lo lắng
loud://to, ồn|flat:căn hộ//phẳng|trick:trò, mẹo/lừa|joke:chuyện cười/nói đùa|hope:niềm hi vọng/hi vọng|cost:/có giá là|post:bài đăng; cây cột/gửi (thư); đăng|sign:tấm biển báo; kí hiệu/kí tên|blow:/thổi|bend:khúc cua/uốn, cúi|swing:cái xích đu/đu đưa|bark:/sủa|order:mệnh lệnh; món gọi; thứ tự/gọi món; ra lệnh|control:nút điều khiển/điều khiển|charge:/sạc (pin); lao tới|store:cửa hàng/cất giữ
close:/đóng/gần|match:que diêm; trận đấu/hợp với, giống với|point:điểm; đầu nhọn/chỉ (về phía)|sound:âm thanh/nghe có vẻ|fly:/bay|save:/cứu; để dành, tiết kiệm|wave:con sóng/vẫy tay|wonder:kỳ quan/tự hỏi|crack:vết nứt/nứt, làm nứt|load:món hàng/chất hàng lên|spell:câu thần chú/đánh vần|burn:/cháy; đốt; làm bỏng|drift:/trôi dạt; trượt cua (đua xe)|cause:nguyên nhân/gây ra
fish:con cá/câu cá|film:bộ phim/quay phim|book:cuốn sách/đặt trước|silence:sự im lặng/làm cho im lặng|grill:bếp nướng/nướng|promise:lời hứa/hứa|kick:cú đá/đá|slide:cầu trượt/trượt|dive:cú lặn/lặn xuống|brush:bàn chải; bút vẽ/chải|burst:/nổ tung|strike:/đánh; điểm chuông|sweep:/quét|trust:lòng tin/tin tưởng|shape:hình dạng/tạo hình`
  .split(/[|\n]/).map((x) => { const i = x.indexOf(':'), [n, v, a] = x.slice(i + 1).split('/'); return [x.slice(0, i).trim(), { n: n || '', v: v || '', a: a || '' }]; }));
/** Verbs whose past is a word of its own: "beginned" stands in a game as a wrong answer, so nothing here may call it the past of begin. */
const OWN_PAST = set(`be bear beat become begin bend bite blow break bring build buy catch choose come cost cut deal dig do draw drink drive eat fall feed feel fight find fly forget forgive freeze get give go grow hang have hear hide hit
  hold hurt keep kneel know lead leave lend let light lose make mean meet pay put read ride ring rise run say see sell send set shake shine shoot shut sing sink sit sleep speak spend spin stand steal stick strike swear sweep swim swing
  take teach tear tell think throw understand wake wear weave win write`);

/** Verbs with no "được / bị": what's happened, a turtle that has lived by the sea. */
const SOLO = set(`happen appear disappear arrive live walk jump hop stay laugh smile cry dance climb crawl sail travel talk work wait rain snow look listen agree dream shout belong erupt sneeze cough apologise complain land wander`);
/** People who are nearly always the ones who do it when they stand before the word: my father cooks, Mum heats some bread. */
const FOLK = set(`mum dad mother father grandma grandpa grandmother grandfather sister brother aunt uncle wife husband son daughter cousin friend neighbour teacher`);
/** Words with -ing that are also a thing of their own. */
const THINGS = new Map([['painting', 'bức tranh'], ['drawing', 'bức vẽ'], ['building', 'toà nhà'], ['crossing', 'ngã tư, chỗ giao nhau']]);
/** Where the line does not tell: words that are nearly always something one does (starts, needs), or a thing (notes, places), in this game. */
const TEND = new Map([...set('need end ring clap start stand bow jump dive turn point show help rest smell taste sound match work use visit').keys()].map((w) => [w, 'v']).concat([...set('note place film book block joke post name step park plant shop').keys()].map((w) => [w, 'n'])));
/** Forms that stand in the dictionary as a whole, but whose sense hangs on the line ("đang chơi" is wrong in "I like playing"): the rule below says
 *  what they mean. Whole forms that are NOT here (missing, worried, glasses, leaves) keep the meaning of the dictionary. */
export const BY_LINE = set(`getting opening carrying waiting hiding holding crossing deciding cleaning snowing sharing shouting barking saving riding blowing burning wrapping collecting practising washing mending wearing shaking pointing
  melting comparing stealing baking drying counting leaving spinning charging trying playing jumping cooking crying watering raining dreaming planning tying ordering working planting bowing swinging flooding changing copying repairing dropping bending
  stamping calling lying clapping juggling spreading erupting recycling folding scaring floating pinching humming waving sliding feeding drifting biting diving brushing relaxing blocking painting drawing building
  asked wanted hated finished followed fixed picked cleaned hopped appeared joined filled suggested wrapped pulled practised washed mended disappeared crawled stayed arrived missed touched hurried pushed preferred belonged explained looked
  helped played cooked danced cried landed watered dreamed planned ordered worked bowed changed switched copied repaired posted signed covered tricked clapped booked fished filmed blocked defeated spelled silenced knocked promised refused complained
  announced admitted cheered erupted wondered kicked caused folded waved cracked swapped grilled sneezed dived apologised weighed
  comes asks hates flies begins opens throws carries sleeps enjoys laughs chases hangs sounds agrees pours blows burns wears shakes points shines wakes prefers belongs obeys knows closes explores looks needs stops costs shows lands lights places ends
  steps orders works posts skis jokes signs sails matches loads spells trusts sweeps causes notes wonders scares waves bursts strikes cracks dives feeds describes weighs`);

const DET = set(`the a an my your his her our their its these those some any no many few several all both most more less fewer other every each another what which whose how two three four five six seven eight nine ten eleven twelve fifteen
  twenty thirty forty fifty hundred thousand first second last next only same much enough little`);
const PREP = set('of in on at to for from with without about into onto through between among near behind under over beside across around during like by than as against along past inside outside above below towards after before');
const BE = set("am is are was were be been being i'm you're we're they're he's she's it's isn't aren't wasn't weren't that's there's who's what's"), HAVE = set("have has had having haven't hasn't hadn't i've you've we've they've");
const AUX = set("do does did don't doesn't didn't can can't cannot could couldn't will won't would wouldn't shall should shouldn't must mustn't may might let let's to please");
const SUBJ = set('he she it who that this everyone everybody someone somebody nobody nothing something everything anyone'), PRON = set('i you he she it we they');
const OFTEN = set('always never often usually sometimes also still really rarely seldom hardly ever already just soon quickly slowly carefully quietly happily suddenly finally nearly almost not now all probably'), SOLID = set('always never often usually sometimes also still really rarely seldom hardly quickly slowly carefully quietly happily suddenly finally');
const AFTER_VERB = set('the a an my your his her our their its this that these those me him us them it you to at in on into onto out up down off away back home here there every well fast again very too around over through along across past alone together like'), ART = set('the a an my your his her our their its this these those you us'), ME = set('me him us them it you');
const JOIN = set('and or but so because if when while that who which where until before after than then'), WHO_HAS = set('been got gone done seen found lost taken made come won left forgotten');
const PAST = set('went gave took broke came said saw ran flew fell blew knew thought wrote hid kept slept built woke spoke ate stole became brought found lost made had got told heard won left met bought caught sat stood sang swam put');

/** b with the ending, in the right spelling (big → bigger, study → studies). Two are right for words such as travel and photo, echo. */
export function spelled(b, end) {
  const y = /[^aeiou]y$/.test(b), cvc = /(^|[^aeiou]|qu)[aeiou][^aeiouwxy]$/.test(b), one = (b.replace(/qu/, 'q').match(/[aeiouy]+/g) || []).length === 1;
  if (end === 's') return y ? [b.slice(0, -1) + 'ies'] : /(s|x|z|ch|sh)$/.test(b) ? [b + 'es'] : /[^aeiou]o$/.test(b) ? [b + 'es', b + 's'] : [b + 's'];
  if (end === "'s") return [b + "'s"];
  if (end === 'ly') return y ? [b.slice(0, -1) + 'ily'] : /[^aeiou]le$/.test(b) ? [b.slice(0, -1) + 'y'] : /ll$/.test(b) ? [b + 'y'] : [b + 'ly'];
  const twice = b + b[b.length - 1] + end;
  if (end === 'ing') { if (b.endsWith('ie')) return [b.slice(0, -2) + 'ying']; if (/[^eoy]e$/.test(b)) return [b.slice(0, -1) + 'ing']; }
  else { if (b.endsWith('e')) return [b + end.slice(1)]; if (y) return [b.slice(0, -1) + 'i' + end]; }
  return cvc && one ? [twice] : cvc ? [b + end, twice] : [b + end];
}
/** 'n' a thing, 'v' something one does, 'nv' both, '' unknown to the lists. */
export function kindOf(b) { const s = SENSES.get(b); if (s) return s.n && s.v ? 'nv' : s.n ? 'n' : s.v ? 'v' : ''; return NOUNS.has(b) ? 'n' : VERBS.has(b) ? 'v' : ''; }

/** The words of one line with what stands between them. at: the place of the word asked about. */
class Line {
  constructor(toks, gaps, isName, isAdj = () => false) { this.isAdj = isAdj; this.t = toks.map((w) => w.toLowerCase()); this.raw = toks; this.gaps = gaps; this.isName = (i) => !!toks[i] && isName(toks[i]); }
  /** Does something close the clause between word i - 1 and word i? */
  cut(i) { return i <= 0 || i >= this.t.length || /[^\s'’-]/.test(this.gaps[i].replace(/\d+/g, '')); }
  /** The base of a word with -s that is only something one does ("sings"), or a thing ("owls"). */
  only(w) { if (!/[^s]s$/.test(w)) return ''; for (const b of [w.slice(0, -1), w.slice(0, -2), w.slice(0, -3) + 'y']) if (spelled(b, 's').includes(w)) { const k = kindOf(b); if (k === 'n' || k === 'v') return k; } return ''; }
  /** Is there a verb for sure in the clause of word i, besides that word (to: only before this word)? */
  verb(i, to = this.t.length) {
    let a = i, z = i; while (!this.cut(a) && !JOIN.has(this.t[a - 1])) a -= 1; while (z + 1 < this.t.length && !this.cut(z + 1) && !JOIN.has(this.t[z + 1])) z += 1; z = Math.min(z, to);
    for (let k = a; k <= z; k++) { const w = this.t[k]; if (k === i || w === 'to') continue; if (k === a && k < i - 1 && kindOf(w).includes('v')) return true; if (BE.has(w) || HAVE.has(w) || (AUX.has(w) && w !== 'please') || PAST.has(w) || VERBS.has(w) || w === 'like' || w === 'go' || w === 'goes' || w === 'come' || w === 'comes' || w === 'use' || this.only(w) === 'v') return true;
      if (/[^e]ed$/.test(w) && w.length > 4 && !DET.has(this.t[k - 1])) return true; if (k > a && PRON.has(this.t[k - 1])) return true; } return false;
  }
  /** The first word of the clause of word i. */
  start(i) { let a = i; while (!this.cut(a) && !JOIN.has(this.t[a - 1])) a -= 1; return a; }
  /** A word with -s: 'n', 'v' or '' when the line does not tell. */
  sKind(i) {
    const t = this.t, next = this.cut(i + 1) ? '' : t[i + 1], has = !!next && (BE.has(next) || HAVE.has(next) || (AUX.has(next) && !/^(to|please|let's|let)$/.test(next))), object = !!next && (ART.has(next) || ME.has(next)); let p = i - 1, often = false;
    if (/^\s*:/.test(this.gaps[i + 1] || '')) return 'n';                                              // Answers: …
    if (/\d\s*$/.test(this.gaps[i])) return !this.cut(i) && kindOf(t[p]) === 'n' ? '' : 'n';        // 3 flags, but not: Camel 1 stands
    while (p >= 0 && !this.cut(p + 1) && OFTEN.has(t[p])) { often ||= SOLID.has(t[p]); p -= 1; }
    const w = p < 0 ? '' : t[p], before = p > 0 && !this.cut(p) ? t[p - 1] : '';
    if (p < 0 || this.cut(p + 1)) {      // the first word of a clause
      if (often) return 'v'; if (has) return 'n'; if (p >= 0 && this.gaps[p + 1].includes('…')) return ME.has(next) ? 'v' : '';      // a word is missing before it
      if (p >= 0 && /^\s*,\s*$/.test(this.gaps[p + 1])) return object && !this.verb(i) ? 'v' : this.only(w) === 'n' && (!next || next === 'and' || next === 'or') ? 'n' : '';
      if (next && /^(over|under|through|into|away|it|them)$/.test(next) && !this.verb(i)) return 'v'; return this.verb(i) ? 'n' : '';
    }
    if (often && !BE.has(w) && !DET.has(w)) return 'v'; if (/^(what|which|who|that)$/.test(w) && object) return 'v'; if (next === 'into') return 'v';
    if (w === 'and' || w === 'or') { const q = before ? this.only(before) : ''; if (object) return 'v'; return q === 'v' && !next ? 'v' : q === 'n' ? 'n' : ''; }
    if (has && !SUBJ.has(w)) return 'n'; if (JOIN.has(w) && !SUBJ.has(w) && !PREP.has(w)) return this.verb(i) ? 'n' : '';
    if (w === 'that' && before && this.verb(p)) return 'v'; if (SUBJ.has(w)) return kindOf(before).includes('v') || AUX.has(before) ? '' : 'v';
    if (this.isName(p) || (/^[A-Z][a-z]/.test(this.raw[p]) && !DET.has(w) && !/^(english|vietnamese|new)$/.test(w) && !this.cut(p) && !/^[A-Z]/.test(this.raw[i]))) return has ? 'n' : 'v';
    if (HAVE.has(w)) return PRON.has(before) && p > 1 && !this.cut(p - 1) && !JOIN.has(t[p - 2]) ? '' : 'n';
    if (DET.has(w) || PREP.has(w) || BE.has(w) || w.endsWith("'s")) return 'n'; if (AUX.has(w) || PRON.has(w)) return '';
    if (FOLK.has(w) && !this.verb(i, i) && !(before && (kindOf(before) === 'v' || PREP.has(before)))) return 'v';      // My father cooks dinner.
    if (next === 'which' && before === 'which') return 'v';      // Which letter answers which window?
    if (kindOf(w).includes('v') && PRON.has(before) && !this.cut(p - 1)) return p > 1 && kindOf(t[p - 2]).includes('n') ? '' : 'n';      // I watch films; but: the next card you take costs …
    if (kindOf(w) === 'v' || this.only(w) === 'v' || this.isAdj(w) || PAST.has(w) || (/[^e]ed$/.test(w) && w.length > 4)) return 'n';
    if (this.only(w) === 'n') return ''; const a = this.start(i), listed = kindOf(w) === 'n';
    if (!listed) return DET.has(before) && next && AFTER_VERB.has(next) && !this.verb(i) ? 'v' : ''; if (this.verb(i, i)) return 'n'; if (this.verb(i)) return '';
    if (next === 'and' && !this.cut(i + 2) && (this.only(t[i + 2]) === 'v' || (/[^s]s$/.test(t[i + 2]) && !this.cut(i + 3) && (ART.has(t[i + 3]) || ME.has(t[i + 3]))))) return 'v'; if (next && AFTER_VERB.has(next)) return 'v';
    return DET.has(before) && !(a > 0 && !this.cut(a)) && !kindOf(next).includes('v') ? 'v' : '';      // My brother plays chess. — no other verb is there
  }
  /** A word with -ing: true after am, is, are, was, were ("is not running", "Are the owls sleeping?"), never "Her hobby is running". */
  now(i) {
    let p = i - 1; while (p >= 0 && !this.cut(p + 1) && OFTEN.has(this.t[p])) p -= 1; if (p < 0 || this.cut(p + 1)) return false;
    if (BE.has(this.t[p])) { for (let k = p - 1; k >= 0 && !this.cut(k + 1); k--) if (/^(hobby|hobbies|job|dream|plan|idea|thing|activity|activities|favourite|sport|secret|rule|problem|part|way|difference)$/.test(this.t[k])) return false; return true; }
    let k = p; while (k > 0 && !this.cut(k) && p - k < 3 && !BE.has(this.t[k])) k -= 1; const lead = this.t[k - 1];
    if (!BE.has(this.t[k]) || !(k === 0 || this.cut(k) || /^(what|why|where|who|how|when)$/.test(lead))) return false;
    return this.t.slice(k + 1, i).every((w) => !PREP.has(w) && !VERBS.has(w) && w !== 'there') && (PRON.has(this.t[k + 1]) || DET.has(this.t[k + 1]) || this.isName(k + 1));
  }
  /** Is the word with -ing a thing here ("a painting of a girl", "a tall building")? */
  thing(i) { let p = i - 1; while (p > 0 && !this.cut(p + 1) && (this.isAdj(this.t[p]) || /^(top|bottom|middle|left|right|next|last|first)$/.test(this.t[p]))) p -= 1; return p >= 0 && !this.cut(p + 1) && (DET.has(this.t[p]) || this.t[p].endsWith("'s")) && !BE.has(this.t[p]); }
  /** A word with -ed: 'past', 'perfect' (after have, has, had), 'passive' (after be, get; before "by") or ''. */
  edKind(i, b = '') {
    const t = this.t, solo = SOLO.has(b); let p = i - 1; const next = this.cut(i + 1) ? '' : t[i + 1]; while (p >= 0 && !this.cut(p + 1) && OFTEN.has(t[p])) p -= 1;
    if (p >= 0 && !this.cut(p + 1)) {      // What's happened? He's lost it: has, not is; "He's called Tom" stays open
      if (HAVE.has(t[p])) return 'perfect'; if (/'s$/.test(t[p])) return solo || (next && (ART.has(next) || ME.has(next))) ? 'perfect' : '';
    }
    if (next === 'by' && !solo) return p >= 0 && !this.cut(p + 1) && (PRON.has(t[p]) || this.isName(p)) ? 'past' : 'passive'; if (p < 0 || this.cut(p + 1)) return p >= 0 && /[,!?]['"”]\s*$/.test(this.gaps[p + 1]) && next && (DET.has(next) || PRON.has(next) || this.isName(i + 1)) ? 'past' : '';      // “Help!” shouted Tom
    const w = t[p]; if (BE.has(w) || /^(get|gets|got|getting)$/.test(w)) return solo ? '' : 'passive';
    let k = p; while (k > 0 && !this.cut(k) && p - k < 3) k -= 1; if ((k === 0 || this.cut(k)) && k < p + 1) { if (/^(have|has|had|haven't|hasn't)$/.test(t[k])) return p > k ? 'perfect' : ''; if (/^(is|are|was|were)$/.test(t[k]) && p > k && !this.t.slice(k + 1, i).some((x) => JOIN.has(x))) return solo ? '' : 'passive'; }
    if (PRON.has(w) || /^(who|what|(every|some|any|no)(one|body)|(every|some|no)thing)$/.test(w) || this.isName(p)) return 'past'; if (w === 'that' && p > 0 && !this.cut(p) && (kindOf(t[p - 1]).includes('n') || (p > 1 && DET.has(t[p - 2]) && !this.cut(p - 1)))) return 'past';
    if (w === 'and' && p > 0 && (PAST.has(t[p - 1]) || /[^e]ed$/.test(t[p - 1])) ) return 'past';
    const thing = kindOf(w).includes('n') || (!kindOf(w) && !/(ly|ed|ing)$/.test(w) && !DET.has(w) && !PREP.has(w) && !AUX.has(w) && !JOIN.has(w)); return thing && p > 0 && DET.has(t[p - 1]) && !this.cut(p) && !/^(named|called)$/.test(t[i]) && !this.verb(i) ? 'past' : '';
  }
  /** 's: 'of' (mum's bag), 'is' (mum's cooking, the cat's on the bed), 'has' (mum's gone). */
  sKeeps(i) { const n = this.cut(i + 1) ? '' : this.t[i + 1]; if (!n) return 'of'; if (WHO_HAS.has(n)) return 'has'; if (/^(a|an|the|not|very|so|too|here|there|just|always|never|still|in|on|at|under|behind|near|my|your|his|her|our|their|going|coming)$/.test(n)) return 'is'; if (/ing$/.test(n) && kindOf(n) !== 'n' && [n.slice(0, -3), n.slice(0, -3) + 'e', n.slice(0, -4)].some((b) => kindOf(b).includes('v') && spelled(b, 'ing').includes(n))) return DET.has(this.t[i + 2]) || PREP.has(this.t[i + 2]) || this.cut(i + 2) ? 'is' : 'of'; return 'of'; }
}

const each = (vi, word) => vi.split(/;\s*/).map((s) => s.split(/,\s*/).map((x) => `${x} ${word}`).join(', ')).join('; ');
const MANY = /^(cái|con|quả|bức|cây|chiếc|người|ngôi|căn|khu|viên|tấm|lá|cuốn|câu|bài|đám|cánh|ngọn|hòn|lời|điệu|giấc|cuộc|chuyến|bông|bình|thanh|cậu|cô|đứa|thợ|khúc|bụi|bộ|buổi|vở|tờ|trận|nụ|sợi|hình|toà|vùng|bước|món|điều|cú|nhà|mẩu|que|mệnh|đường|phần|cơn|dải|hạt|quán|tiếng|bữa) /, DAY = /^(mon|tues|wednes|thurs|fri|satur|sun)day$/;
/** The Vietnamese line for the word at place i. b: its dictionary form, end: 's', "'s", 'ed', 'ing', 'er', 'est' or 'ly', vi: the meaning of b, line: a
 *  Line, places: every place of that word in the line (two uses in one sentence: the open form), adj: takes b -er, -est? */
export function meaning(w, b, end, vi, line, places, adj) {
  const S = SENSES.get(b) || {}, kind = kindOf(b), shownB = DAY.test(b) || b === 'english' ? b[0].toUpperCase() + b.slice(1) : b, right = spelled(b, end).includes(w); vi = vi.replace(/ \((quá khứ|dạng) [^)]*\)$/, ''); const noun = S.n || vi, verb = S.v || vi, mixed = S.n && S.v ? `${S.n}; ${S.v}` : S.n || S.v || vi, made = `(${shownB} + ${end})`;
  const all = (f) => { const x = new Set(places.map(f)); return x.size === 1 ? [...x][0] : ''; };
  if (end === "'s") { const u = all((i) => line.sKeeps(i)), one = noun.split(';')[0]; return u === 'of' ? `của ${one}` : u ? `${one} (= ${shownB} ${u})` : `${one} ${made}`; }
  if (!right) return `${adj && S.a ? S.a : mixed} ${made}`;
  if (end === 's') {
    if (DAY.test(b)) return `${vi} hằng tuần ${made}`; const k = kind === 'n' || kind === 'v' ? kind : all((i) => line.sKind(i) || TEND.get(b) || '');
    return k === 'n' ? `${MANY.test(noun) ? 'những ' : ''}${noun} (số nhiều của ${shownB})` : k === 'v' ? `${verb} (${b}, đi với he/she/it)` : `${mixed} ${made}`;
  }
  if (end === 'er' && adj) return `${each(S.a || vi, 'hơn')} (từ ${b})`; if (end === 'est') return `${each(S.a || vi, 'nhất')} (từ ${b})`;
  if (end === 'ly') return kind && !S.a ? `${vi} ${made}` : `một cách ${S.a || vi} (từ ${b})`;
  if (!kind.includes('v')) return `${mixed} ${made}`; if (end === 'er') return `người hoặc vật ${verb} (từ ${b})`;
  if (end === 'ing' && THINGS.has(w)) { const own = THINGS.get(w); if (all((i) => (line.thing(i) ? 'thing' : '-')) === 'thing') return own; if (!places.some((i) => line.now(i))) return `${own}; ${verb} ${made}`; }
  if (end === 'ing') return all((i) => (line.now(i) ? 'now' : '-')) === 'now' ? `đang ${verb} (từ ${b})` : `${verb} ${made}`;
  if (OWN_PAST.has(b)) return `${verb} ${made}`; const k = all((i) => line.edKind(i, b) || '-');
  return k === 'past' ? `đã ${verb} (quá khứ của ${b})` : k === 'perfect' ? `đã ${verb} (dạng 3 của ${b})` : k === 'passive' ? `được / bị ${verb} (dạng 3 của ${b})` : `${verb} ${made}`;
}
export { Line };
