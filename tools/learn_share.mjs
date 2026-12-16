// (16/12) "Tỉ lệ học phải đạt ~30%" (the parent, 26/11): how much of a child's play time and of the EXP they earn comes from LEARNING,
// for one typical hour of play at several levels. Pure maths on core/progress.js; the minutes of each activity and the speed of hunting
// are ASSUMPTIONS written below (change them and run again): node tools/learn_share.mjs [minutes of hunting] [seconds a monster]
import { expNeed, killsPerLevel, LEARN, LESSON_ANSWERS, DAILY_SHARE } from '../src/core/progress.js';
import { PAY as READ_PAY } from '../src/core/readings.js';

const huntMin = Number(process.argv[2] || 40), secPerKill = Number(process.argv[3] || 25);
// one day's learning that the game offers (each has its own daily limit in the game)
const LEARNING = [
  { what: 'bài học hằng ngày (9 câu đúng)', min: 6, share: LEARN.lesson * LESSON_ANSWERS },
  { what: '10 bong bóng chữ mới', min: 4, share: LEARN.bubbleNew * 10 },
  { what: '5 rương chữ', min: 3, share: LEARN.chest * 5 },
  { what: 'bài đọc của vùng (một lần mỗi vùng)', min: 4, share: READ_PAY.share },
];
const QUESTS = { what: '3 việc hằng ngày của bảng', share: DAILY_SHARE * 3 };
const learnMin = LEARNING.reduce((t, a) => t + a.min, 0), learnShare = LEARNING.reduce((t, a) => t + a.share, 0);

console.log(`Một buổi mẫu: ${learnMin} phút học (${LEARNING.map((a) => a.what).join(', ')}) + ${huntMin} phút săn quái (một con mỗi ${secPerKill} giây).`);
console.log(`Theo THỜI GIAN: học ${Math.round(100 * learnMin / (learnMin + huntMin))}% của buổi chơi.`);
console.log('Theo EXP (phần thanh cấp; nhiệm vụ hằng ngày tính riêng):');
console.log('cấp | quái/cấp | học | săn | việc ngày | % EXP từ học');
for (const level of [3, 8, 15, 22, 35, 50, 65]) {
  const kills = huntMin * 60 / secPerKill, hunt = kills / killsPerLevel(level), q = QUESTS.share;
  console.log(`${String(level).padStart(3)} | ${String(killsPerLevel(level)).padStart(8)} | ${learnShare.toFixed(2)} | ${hunt.toFixed(2)} | ${q.toFixed(2)} | ${Math.round(100 * learnShare / (learnShare + hunt + q))}%`);
}
console.log(`(Một thanh cấp ở cấp 22 = ${expNeed(22)} EXP; học trong một buổi = ${learnShare.toFixed(2)} thanh, tức khoảng ${Math.round(learnShare * 100)}% một cấp.)`);
