const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const FINGERS = {
  R: { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 },
  L: { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 },
};
FINGERS.B = { ...FINGERS.L, ...FINGERS.R }; // bài hai tay
const HAND_NAME = { R: 'Tay phải', L: 'Tay trái', B: 'Hai tay' };
const LOW = 47, HIGH = 72;  // bàn phím trên màn hình: Si 2 đến Đô 5
const METER = 4;            // mọi bài đều nhịp 4 phách
const BEAT_TOLERANCE = 0.3; // bấm lệch quá chừng này của một phách thì tính là sớm hoặc trễ

// Nét vẽ khoá Sol và khoá Fa (lấy từ phông Noto Music, giấy phép OFL), theo hệ 1000 đơn vị, trục dọc hướng lên.
const CLEF = {
  sol: 'M314 801Q300 854 291 906Q282 958 282 1012Q282 1059 288 1100Q295 1142 307 1177Q320 1217 341 1252Q362 1288 386 1311Q409 1334 427 1334Q451 1334 493 1249Q514 1206 524 1156Q534 1106 534 1049Q534 978 515 908Q496 837 460 775Q423 713 372 666L407 498Q422 500 432 501Q442 502 447 502Q508 502 556 468Q604 433 632 377Q661 321 661 254Q661 177 622 116Q582 54 503 25Q508 8 532 -117Q538 -147 541 -164Q544 -182 545 -195Q546 -208 546 -225Q546 -275 522 -314Q497 -354 456 -376Q414 -398 363 -398Q311 -398 271 -378Q231 -359 208 -324Q185 -290 185 -245Q185 -197 212 -165Q238 -133 287 -133Q329 -133 356 -164Q382 -194 382 -236Q382 -272 357 -299Q332 -326 292 -326H282Q308 -365 364 -365Q433 -365 472 -320Q511 -275 511 -205Q511 -188 507 -160Q503 -131 493 -91Q483 -51 478 -25Q472 1 470 12Q436 2 390 2Q304 2 222 52Q142 102 96 184Q50 266 50 361Q50 451 91 530Q132 609 192 675Q253 741 314 801ZM341 826Q364 838 390 870Q416 903 440 945Q464 987 479 1030Q494 1072 494 1106Q494 1142 483 1163Q472 1184 445 1184Q421 1184 398 1162Q376 1140 358 1104Q341 1067 331 1022Q321 977 321 930Q321 898 328 872Q334 846 341 826ZM495 55Q593 97 593 227Q593 270 571 306Q549 341 512 362Q475 383 429 383ZM398 379Q371 373 347 354Q323 334 308 306Q294 279 294 248Q294 223 307 196Q320 170 339 154Q352 142 365 136Q380 129 380 123Q380 120 370 117Q332 126 302 151Q271 176 254 212Q236 247 236 287Q236 330 254 370Q271 410 302 442Q334 474 374 490L345 641Q229 547 174 456Q120 366 120 277Q120 212 154 156Q188 100 247 66Q306 31 380 31Q400 31 420 35Q441 39 464 45Z',
  fa: 'M50 123Q216 231 288 301Q336 348 373 408Q410 469 432 536Q453 603 453 669Q453 728 435 774Q417 819 383 845Q349 871 302 871Q284 871 264 867Q245 863 224 855Q181 839 158 814Q135 788 135 765Q135 756 143 752Q151 748 158 748Q168 748 183 752Q190 754 196 755Q203 756 210 756Q248 756 272 734Q296 711 296 674Q296 638 266 612Q236 586 195 586Q146 586 111 617Q76 648 76 697Q76 756 109 802Q142 848 198 874Q255 900 324 900Q400 900 460 867Q520 834 556 776Q591 719 591 646Q591 551 538 464Q511 419 476 379Q442 339 389 298Q336 256 256 208Q176 160 57 101ZM687 809Q710 809 726 793Q742 777 742 754Q742 731 726 716Q710 700 687 700Q664 700 648 716Q632 731 632 754Q632 777 648 793Q664 809 687 809ZM687 589Q710 589 726 573Q742 557 742 534Q742 511 726 496Q710 480 687 480Q664 480 648 496Q632 511 632 534Q632 557 648 573Q664 589 687 589Z',
};

const $ = id => document.getElementById(id);
const noteName = midi => NAMES[midi % 12];
const isBlack = midi => [1, 3, 6, 8, 10].includes(midi % 12);

// 'E4:2' -> một nốt ngân 2 phách; 'C3+E3+G3' -> các nốt bấm cùng lúc; 'F3/2' -> ghi rõ số ngón;
// 'F#4' là Fa thăng, 'Bb4' là Si giáng. `spell` giữ cách viết của từng nốt: bậc trên khuông nhạc (mỗi dòng kẻ
// hay khe là một bậc), dấu hoá, và tên hiện ra màn hình.
function parseNotes(text) {
  return text.split(' ').map(token => {
    const [together, beats] = token.split(':');
    const midis = [];
    const fingers = {};
    const spell = {};
    for (const part of together.split('+')) {
      const [, letter, mark, octave, finger] = part.match(/^([A-G])([#b]?)(\d)(?:\/(\d))?$/);
      const midi = SEMITONE[letter] + (mark === '#' ? 1 : mark === 'b' ? -1 : 0) + 12 * (+octave + 1);
      midis.push(midi);
      if (finger) fingers[midi] = +finger;
      spell[midi] = { degree: +octave * 7 + 'CDEFGAB'.indexOf(letter), mark, name: NAMES[SEMITONE[letter]] + mark };
    }
    return { midis, fingers, spell, beats: +beats || 1 };
  });
}
for (const lesson of LESSONS) {
  lesson.steps.forEach((step, i) => {
    if (step.notes) step.seq = parseNotes(step.notes);
    // Mỗi bước tự mang theo những gì nó cần để chạy một mình, vì buổi ôn tập trộn các bước của nhiều bài.
    step.line = `${lesson.id}-${i + 1}`; // mã câu thầy nói
    step.hand = step.hand || lesson.hand; // một bước có thể ghi riêng tay nào đánh
    step.staff = !!lesson.staff;
    step.from = lesson.title;
  });
}
// Bài còn là bản nháp (chưa thu âm) chỉ hiện khi mở trang với đuôi #nhap.
const COURSE = location.hash === '#nhap' ? LESSONS : LESSONS.filter(lesson => !lesson.draft);

// ---------- Giọng nói: phát tệp thu sẵn audio/<mã>.mp3 ----------
// Dùng một phần tử audio duy nhất: lần phát đầu nằm trong cú chạm chọn bài, nhờ vậy
// iPhone và iPad cho phép các lần phát sau (do nốt đàn kích hoạt) mà không cần chạm.
const player = new Audio();

// Nói câu có mã `id`. `then` chạy khi nói xong; nếu tệp không phát được thì chạy sau
// một khoảng chờ ước theo độ dài câu. Câu chưa thu giọng thì thầy im, chờ đủ lâu cho người học đọc chữ.
function say(id, then) {
  let fired = false;
  const done = () => {
    if (fired) return;
    fired = true;
    if (then) then();
  };
  if (UNVOICED.has(id)) {
    player.onended = player.onerror = null;
    player.pause();
    if (then) setTimeout(done, 1200 + LINES[id].length * 65);
    return;
  }
  player.onended = player.onerror = done;
  player.src = `audio/${id}.mp3`;
  player.play().catch(done);
  if (then) setTimeout(done, 2000 + LINES[id].length * 110);
}

// ---------- Âm thanh (phím chạm, Nghe mẫu, tiếng gõ nhịp) ----------
let audio;
function ensureAudio() {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
}

function tone(midi, seconds) {
  ensureAudio();
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'triangle';
  osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.3, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + seconds);
}

// Một tiếng gõ nhịp vào thời điểm `at` (giây, theo đồng hồ của audio). Trả về nút âm lượng để còn tắt được.
function click(at, accent) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.frequency.value = accent ? 1600 : 1000;
  gain.gain.setValueAtTime(0.3, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + 0.06);
  return gain;
}

// ---------- Bàn phím trên màn hình ----------
const keys = new Map(); // midi -> phần tử phím
const held = new Set(); // các nốt đang được giữ, để nhận hợp âm và đo độ ngân

function buildKeyboard() {
  let whites = 0;
  for (let midi = LOW; midi <= HIGH; midi++) {
    const key = document.createElement('button');
    key.className = isBlack(midi) ? 'key black' : 'key white';
    if (midi % 12 === 0) key.classList.add('c');
    if (midi === 60) key.classList.add('middle');
    key.tabIndex = -1; // phím chỉ nhận chạm, không nằm trong thứ tự Tab
    key.setAttribute('aria-label', midi === 60 ? 'Đô giữa' : noteName(midi));
    key.innerHTML = '<span class="finger"></span><span class="lab"></span>';
    key.lastChild.textContent = isBlack(midi) ? '' : noteName(midi);
    if (isBlack(midi)) key.style.left = `calc(${whites} * var(--w) - var(--bw) / 2)`;
    else whites++;
    key.addEventListener('pointerdown', event => {
      event.preventDefault();
      tone(midi, 0.7);
      noteOn(midi);
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
      key.addEventListener(type, () => noteOff(midi));
    }
    keys.set(midi, key);
    $('kb').append(key);
  }
  $('kb').style.setProperty('--w', `calc(100% / ${whites})`);
}

function flash(midi, kind, ms = 350) {
  const key = keys.get(midi);
  if (!key) return;
  key.classList.add(kind);
  setTimeout(() => key.classList.remove(kind), ms);
}

// ---------- MIDI ----------
const MIDI_LABEL = {
  none: 'Chưa thấy đàn',
  blocked: 'MIDI bị chặn',
  unsupported: 'Trình duyệt không nhận MIDI',
};
let midiName = '';
function setMidi(state, deviceName) {
  midiName = state === 'on' ? deviceName : '';
  document.body.classList.toggle('piano', state === 'on'); // đã nối đàn thật thì không vẽ bàn phím trên màn hình
  for (const chip of document.querySelectorAll('.chip')) {
    chip.textContent = state === 'on' ? deviceName : MIDI_LABEL[state];
    chip.classList.toggle('on', state === 'on');
  }
}

function connectMidi() {
  if (!navigator.requestMIDIAccess) return setMidi('unsupported');
  navigator.requestMIDIAccess().then(access => {
    const hook = () => {
      let found = '';
      access.inputs.forEach(input => {
        input.onmidimessage = event => {
          const [status, note, velocity] = event.data;
          const kind = status & 0xf0;
          if (kind === 0x90 && velocity > 0) {
            if (!journal.low || note < journal.low) journal.low = note; // dải phím của cây đàn thật
            if (note > journal.high) journal.high = note;
            noteOn(note);
          }
          else if (kind === 0x80 || kind === 0x90) noteOff(note); // nhả phím (có đàn gửi "bấm với lực 0")
        };
        if (input.state !== 'disconnected' && !found) found = input.name || 'Đàn MIDI';
      });
      setMidi(found ? 'on' : 'none', found);
    };
    access.onstatechange = hook;
    hook();
  }, () => setMidi('blocked'));
}

// ---------- Tiến độ đã lưu ----------
let finishedIds = [];
try {
  finishedIds = JSON.parse(localStorage.getItem('piano.done')) || [];
} catch (e) { /* không có bộ nhớ: vẫn học được, chỉ không lưu dấu */ }

// ---------- Sổ hành trình: ngày tập, số nốt, dải phím của đàn, vài cột mốc ----------
// Ngày theo giờ của máy, dạng 2026-12-29; shift = -1 là hôm qua.
function dayKey(shift = 0) {
  const d = new Date();
  d.setDate(d.getDate() + shift);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
// Số nốt đếm riêng theo từng máy (by[mã máy]) rồi cộng lại, nhờ vậy gộp sổ của hai máy không bao giờ đếm trùng.
// stars: số sao cao nhất của từng bài. slip / fix: lần gần nhất một câu bị vấp / được đánh sạch (mili giây),
// câu nào vấp sau lần đánh sạch gần nhất thì cần ôn. daily: ngày gần nhất đã làm xong buổi ôn.
const journal = { days: {}, by: {}, low: 0, high: 0, best: 0, clean: false, beat: false, stars: {}, slip: {}, fix: {}, daily: '' };
let deviceId = '';
try {
  Object.assign(journal, JSON.parse(localStorage.getItem('piano.journal')));
  deviceId = localStorage.getItem('piano.device') || '';
  if (!deviceId) {
    deviceId = Math.random().toString(36).slice(2, 10);
    localStorage.setItem('piano.device', deviceId);
  }
} catch (e) { /* không có bộ nhớ: sổ chỉ sống trong lần mở này */ }
deviceId = deviceId || 'tam';
if (journal.notes && !journal.by[deviceId]) journal.by[deviceId] = { notes: journal.notes, right: journal.right }; // sổ kiểu cũ đếm chung một chỗ
delete journal.notes;
delete journal.right;
const myCount = () => (journal.by[deviceId] = journal.by[deviceId] || { notes: 0, right: 0 });
const totals = () => Object.values(journal.by).reduce(
  (sum, count) => ({ notes: sum.notes + count.notes, right: sum.right + count.right }), { notes: 0, right: 0 });

function storeLocal() {
  try {
    localStorage.setItem('piano.done', JSON.stringify(finishedIds));
    localStorage.setItem('piano.journal', JSON.stringify(journal));
  } catch (e) { /* xem ghi chú ở trên */ }
}
function saveProgress() {
  storeLocal();
  if (syncCode) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(sync, 3000); // gom vài lần lưu liền nhau thành một lần gửi
  }
}

// ---------- Lưu chung giữa các máy ----------
// Sổ tiến độ nằm trên Supabase, tra theo một mã đồng bộ 12 ký tự. Khoá dưới đây là khoá công khai:
// nó chỉ gọi được hai hàm piano_load và piano_save, và hai hàm đó chỉ làm việc khi có đúng mã.
const CLOUD = 'https://yuzaxcmcnwtqyhgyygiw.supabase.co/rest/v1/rpc/';
const CLOUD_KEY = 'sb_publishable_5Eca7MgoDZ_DQ2uVUBcg_A_C_QprQtg';
const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // bỏ I, L, O, 0, 1 cho khỏi đọc nhầm
let syncCode = '';
let syncNote = ''; // dòng trạng thái hiện ở trang Hành trình
let syncTimer = 0;
try {
  syncCode = localStorage.getItem('piano.sync') || '';
} catch (e) { /* không có bộ nhớ thì không nối máy được */ }
const prettyCode = code => code.replace(/(.{4})(?=.)/g, '$1-');

function setSyncCode(code) {
  syncCode = code;
  try {
    if (code) localStorage.setItem('piano.sync', code);
    else localStorage.removeItem('piano.sync');
  } catch (e) { /* xem ghi chú ở trên */ }
}

async function cloud(name, body) {
  const response = await fetch(CLOUD + name, {
    method: 'POST',
    headers: { apikey: CLOUD_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`cloud ${response.status}`);
  return response.status === 204 ? null : response.json();
}

// Gộp sổ trên máy chủ vào sổ của máy này. Phép gộp chỉ lấy hợp và lấy số lớn hơn,
// nên gộp bao nhiêu lần, theo thứ tự nào cũng ra cùng một kết quả.
function mergeProgress(remote) {
  for (const id of remote.done || []) if (!finishedIds.includes(id)) finishedIds.push(id);
  const theirs = remote.journal || {};
  for (const day in theirs.days) journal.days[day] = Math.max(journal.days[day] || 0, theirs.days[day]);
  for (const device in theirs.by) {
    const mine = journal.by[device] || { notes: 0, right: 0 };
    journal.by[device] = {
      notes: Math.max(mine.notes, theirs.by[device].notes),
      right: Math.max(mine.right, theirs.by[device].right),
    };
  }
  if (theirs.low && (!journal.low || theirs.low < journal.low)) journal.low = theirs.low;
  journal.high = Math.max(journal.high, theirs.high || 0);
  journal.clean = journal.clean || !!theirs.clean;
  journal.beat = journal.beat || !!theirs.beat;
  for (const field of ['stars', 'slip', 'fix']) {
    for (const key in theirs[field]) journal[field][key] = Math.max(journal[field][key] || 0, theirs[field][key]);
  }
  if ((theirs.daily || '') > journal.daily) journal.daily = theirs.daily;
  journal.best = Math.max(journal.best, theirs.best || 0, streak());
}

// Kéo sổ trên máy chủ về, gộp vào sổ máy này, rồi đẩy bản đã gộp lên lại.
async function sync() {
  if (!syncCode) return;
  clearTimeout(syncTimer);
  try {
    const remote = await cloud('piano_load', { p_code: syncCode });
    if (remote) mergeProgress(remote);
    storeLocal();
    await cloud('piano_save', { p_code: syncCode, p_data: { done: finishedIds, journal } });
    syncNote = `Đã lưu chung lúc ${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}.`;
  } catch (e) {
    syncNote = 'Chưa lưu chung được, app sẽ thử lại sau. Tiến độ vẫn còn nguyên trên máy này.';
  }
  if (!$('home').hidden) renderHome();
  if (!$('profile').hidden) renderProfile();
}

// Tạo mã mới cho máy này và đưa sổ hiện có lên máy chủ.
async function createSyncCode() {
  const picks = crypto.getRandomValues(new Uint8Array(12));
  setSyncCode([...picks].map(n => CODE_LETTERS[n % CODE_LETTERS.length]).join(''));
  await sync();
}

// Nối máy này với mã đã tạo trên máy khác. Trả về câu báo lỗi, hoặc chuỗi rỗng nếu nối được.
async function joinSyncCode(typed) {
  const code = typed.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[A-Z2-9]{12}$/.test(code)) return 'Mã gồm 12 chữ và số. Bạn coi lại mã trên máy kia rồi nhập lại nha.';
  let found;
  try {
    found = await cloud('piano_load', { p_code: code });
  } catch (e) {
    return 'Chưa hỏi được máy chủ. Bạn kiểm tra mạng rồi thử lại.';
  }
  if (!found) return 'Không thấy mã này. Bạn coi lại mã trên máy kia rồi nhập lại nha.';
  setSyncCode(code);
  await sync();
  return '';
}

// Số ngày tập liên tiếp. Hôm nay chưa tập thì chuỗi tính tới hôm qua, để còn kịp giữ.
function streak() {
  const from = journal.days[dayKey()] ? 0 : -1;
  let count = 0;
  while (journal.days[dayKey(from - count)]) count++;
  return count;
}

// Đánh xong một bước: tính cho ngày hôm nay.
function logStep() {
  journal.days[dayKey()] = (journal.days[dayKey()] || 0) + 1;
  journal.best = Math.max(journal.best, streak());
  saveProgress();
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
function achievements() {
  const chapters = [...new Set(LESSONS.map(item => item.chapter))];
  return [
    { stamp: 'Đô', title: 'Nốt đầu tiên', how: 'Bấm trúng một nốt trong bài học', got: totals().right >= 1 },
    { stamp: '1', title: 'Xong bài đầu', how: 'Học xong một bài', got: finishedIds.length >= 1 },
    { stamp: '0', title: 'Sạch bong', how: 'Xong một bài mà không trật nốt nào', got: journal.clean },
    ...chapters.map((chapter, i) => ({
      stamp: ROMAN[i],
      title: `Hết chương ${chapter}`,
      how: COURSE.some(item => item.chapter === chapter) ? 'Học xong mọi bài của chương' : 'Chương này sắp mở',
      got: LESSONS.filter(item => item.chapter === chapter).every(item => finishedIds.includes(item.id)),
    })),
    { stamp: '4/4', title: 'Giữ nhịp ngon', how: 'Đánh trúng nhịp ngay lần đầu', got: journal.beat },
    { stamp: '3', title: 'Ba ngày liền', how: 'Tập 3 ngày liên tiếp', got: journal.best >= 3 },
    { stamp: '7', title: 'Một tuần liền', how: 'Tập 7 ngày liên tiếp', got: journal.best >= 7 },
    { stamp: '30', title: 'Một tháng liền', how: 'Tập 30 ngày liên tiếp', got: journal.best >= 30 },
    { stamp: '100', title: 'Trăm nốt', how: 'Bấm trúng 100 nốt', got: totals().right >= 100 },
    { stamp: '1000', title: 'Ngàn nốt', how: 'Bấm trúng 1000 nốt', got: totals().right >= 1000 },
  ];
}

// ---------- Giữ màn hình sáng khi đang học ----------
let wakeLock;
async function keepAwake() {
  try {
    wakeLock = await navigator.wakeLock.request('screen');
  } catch (e) { /* máy không hỗ trợ */ }
}
document.addEventListener('visibilitychange', () => {
  if (lesson && document.visibilityState === 'visible') keepAwake();
  if (document.visibilityState === 'hidden') storeLocal();
  else sync(); // quay lại app: lấy tiến độ mới từ máy kia
});

// ---------- Buổi học ----------
let lesson = null;   // bài đang học
let stepIdx = 0;     // bước hiện tại; bằng số bước nghĩa là đã xong bài
let pos = 0;         // nốt đang chờ trong dãy
let misses = [];     // số lần bấm sai tại từng nốt, ở lượt đánh này
let marks = null;    // các nốt có vấn đề ở lượt trước, để gạch đỏ khi đánh lại
let wrongTotal = 0;
let locked = false;  // vừa đánh xong bước, đang chờ sang bước mới
let run = 0;         // tăng mỗi lần đổi bước hay nghe lại, để bỏ qua lời hẹn cũ
let praiseIdx = 0;
let demoTimers = [];
let skipped = false; // bài có bước bị bỏ qua thì không tính là "sạch bong"
let faults = 0;       // số lượt đánh theo nhịp bị hỏng trong bài này
let beat = null;     // lượt đánh theo máy gõ nhịp đang chạy (xem startCount)

const currentStep = () => lesson.steps[stepIdx];
const stepLine = () => currentStep().line;
// Bọc một việc sẽ làm sau: chỉ làm nếu người học vẫn đang ở đúng chỗ đó.
const later = action => {
  const thisRun = run;
  return () => {
    if (thisRun === run) action();
  };
};

// Số nốt và hợp âm phải bấm trong cả bài.
const targetCount = item => item.steps.reduce((sum, step) => sum + (step.seq ? step.seq.length : 1), 0);

// Sao của lần học này, theo tỉ lệ bấm trúng: từ 95% được 3 sao, từ 80% được 2 sao. Bỏ qua bước nào thì chỉ 1 sao.
function earnedStars() {
  if (skipped) return 1;
  const targets = targetCount(lesson);
  const accuracy = targets / (targets + wrongTotal + faults);
  return accuracy >= 0.95 ? 3 : accuracy >= 0.8 ? 2 : 1;
}

// Buổi ôn: tối đa 5 câu đang vấp (vấp lâu nhất ôn trước). Không có câu nào đang vấp thì ôn câu chót,
// tức là cả bài, của hai bài lâu chưa đánh nhất.
function buildReview() {
  const weak = COURSE.flatMap(item => item.steps)
    .filter(step => (journal.slip[step.line] || 0) > (journal.fix[step.line] || 0))
    .sort((a, b) => journal.slip[a.line] - journal.slip[b.line])
    .slice(0, 5);
  if (weak.length) return { steps: weak, weak: true };
  const songs = COURSE.filter(item => finishedIds.includes(item.id))
    .map(item => item.steps[item.steps.length - 1])
    .sort((a, b) => (journal.fix[a.line] || 0) - (journal.fix[b.line] || 0))
    .slice(0, 2);
  return { steps: songs, weak: false };
}

function openLesson(index) {
  startLesson(COURSE[index]);
}

function startLesson(item) {
  lesson = item;
  stepIdx = 0;
  wrongTotal = 0;
  skipped = false;
  faults = 0;
  $('home').hidden = true;
  $('lesson').hidden = false;
  keepAwake();
  ensureAudio(); // phải mở trong cú chạm này thì về sau máy gõ nhịp mới tự kêu được
  enterStep();
}

function goHome() {
  run++;
  lesson = null;
  stopDemo();
  stopCount();
  player.pause();
  saveProgress();
  if (wakeLock) wakeLock.release();
  $('lesson').hidden = true;
  $('home').hidden = false;
  renderHome();
}

function enterStep() {
  run++;
  locked = false;
  pos = 0;
  misses = (currentStep().seq || [0]).map(() => 0);
  marks = null;
  stopDemo();
  stopCount();
  setFeedback('');
  render();
  introduce();
}

// Đọc lời hướng dẫn của bước; bước theo nhịp thì đọc xong máy tự gõ nhịp.
function introduce() {
  say(stepLine(), currentStep().bpm ? later(startCount) : undefined);
}

function nextStep() {
  stepIdx++;
  if (stepIdx < lesson.steps.length) return enterStep();
  run++;
  locked = false;
  stopDemo();
  stopCount();
  if (lesson.review) {
    journal.daily = dayKey();
  } else {
    if (!finishedIds.includes(lesson.id)) finishedIds.push(lesson.id);
    journal.stars[lesson.id] = Math.max(journal.stars[lesson.id] || 0, earnedStars());
    if (!wrongTotal && !skipped) journal.clean = true;
  }
  saveProgress();
  render();
  say(lesson.endLine || `${lesson.id}-end`);
}

function noteOn(midi) {
  held.add(midi);
  handleNote(midi);
}

function noteOff(midi) {
  held.delete(midi);
  if (beat && beat.key[midi] !== undefined && beat.off[beat.key[midi]] === undefined) {
    beat.off[beat.key[midi]] = performance.now();
  }
}

function handleNote(midi) {
  if (!lesson || locked || stepIdx >= lesson.steps.length) return flash(midi, 'press');
  const step = currentStep();
  if (step.bpm && !beat) return flash(midi, 'press'); // bước theo nhịp: chờ máy gõ nhịp chạy đã
  const target = step.seq && step.seq[pos];
  if (step.seq && !target) return flash(midi, 'press'); // đã đánh hết câu, đang chờ chấm nhịp
  const ok = step.pc ? step.pc.includes(midi % 12) : target.midis.includes(midi);
  flash(midi, ok ? 'good' : 'bad');
  myCount().notes++;
  if (ok) myCount().right++;

  if (!ok) {
    misses[pos]++;
    wrongTotal++;
    if (!beat) tell(wrongLine(step, target, midi), 'bad'); // đang gõ nhịp thì thầy không nói chen vào
    render();
    return;
  }

  if (step.seq && !target.midis.every(note => held.has(note))) return; // hợp âm: chờ đủ các nốt cùng được giữ
  if (beat) {
    beat.on[pos] = performance.now();
    for (const note of target.midis) beat.key[note] = pos;
  }
  pos++;
  if (beat || (step.seq && pos < step.seq.length)) { // đang gõ nhịp thì hết câu vẫn chờ đồng hồ rồi mới chấm
    setFeedback('');
    render();
    return;
  }
  completeStep(step);
}

// Câu thầy nói khi bấm sai một nốt.
function wrongLine(step, target, midi) {
  if (step.pc) return `${stepLine()}-hint`;
  if (target.midis.length > 1) return 'chord-wrong';
  const want = target.midis[0];
  if (midi % 12 === want % 12) return midi < want ? 'low' : 'high'; // đúng tên nốt mà lệch quãng tám
  const slug = target.spell[want].mark ? '' : NOTE_SLUG[want % 12]; // nốt thăng giáng không có câu riêng
  if (!slug) return 'wrong-any';
  if (!step.quiz && step.seq.length > 1) return `wrong-${slug}`; // nốt đang chờ đã hiện sẵn, chỉ cần nhắc tên nốt
  return `${midi < want ? 'right' : 'left'}-${slug}`;
}

function completeStep(step) {
  const bad = misses.flatMap((count, i) => (count ? [i] : []));
  // Đánh hết một câu nhưng có vấp: chỉ ra chỗ sai rồi cho đánh lại cả câu.
  if (step.seq && step.seq.length > 1 && bad.length) {
    let line = 'review-some';
    if (bad.length > 3) line = 'review-many';
    else if (bad.length === 1 && step.seq[bad[0]].midis.length === 1) {
      const only = step.seq[bad[0]];
      if (!only.spell[only.midis[0]].mark) line = `review-${NOTE_SLUG[only.midis[0] % 12]}`;
    }
    marks = misses;
    misses = misses.map(() => 0);
    pos = 0;
    journal.slip[step.line] = Date.now();
    tell(line, 'bad');
    render();
    return;
  }
  locked = true;
  journal[marks || misses.some(Boolean) ? 'slip' : 'fix'][step.line] = Date.now();
  logStep();
  render();
  tell(marks ? 'retry-ok' : `praise-${(praiseIdx++ % 4) + 1}`, 'good', later(nextStep));
}

// ---------- Đánh theo máy gõ nhịp ----------
// Máy gõ 4 tiếng chuẩn bị rồi gõ tiếp suốt câu nhạc. Hết câu, app so giờ bấm từng nốt
// với giờ lẽ ra phải bấm, rồi khen hoặc nói bị gì và cho đánh lại.
// Người học chọn đánh chậm hơn tốc độ của bài: 100%, 80% hoặc 60%. Máy nhớ lựa chọn này cho các lần sau.
const TEMPOS = [1, 0.8, 0.6];
let tempo = TEMPOS.includes(+localStorage.getItem('piano.tempo')) ? +localStorage.getItem('piano.tempo') : 1;
const beatMs = step => 60000 / (step.bpm * tempo); // mili giây mỗi phách

function startCount() {
  stopCount();
  const step = currentStep();
  const dur = beatMs(step);
  const total = Math.ceil(step.seq.reduce((sum, note) => sum + note.beats, 0));
  ensureAudio();
  const start = performance.now() + 300; // tiếng gõ đầu tiên
  const audioBase = audio.currentTime - performance.now() / 1000;
  const lag = (audio.outputLatency || audio.baseLatency || 0) * 1000; // tiếng gõ tới tai trễ chừng này
  pos = 0;
  misses = misses.map(() => 0);
  beat = { dur, t0: start + METER * dur + lag, on: [], off: [], key: {}, clicks: [], timers: [] };
  for (let i = 0; i < METER + total; i++) {
    const at = start + i * dur;
    beat.clicks.push(click(audioBase + at / 1000, i % METER === 0));
    beat.timers.push(setTimeout(() => showBeat(i), at - performance.now()));
  }
  beat.timers.push(setTimeout(finishCount, start + (METER + total + 0.5) * dur - performance.now()));
  setFeedback('');
  render();
}

function stopCount() {
  if (!beat) return;
  beat.timers.forEach(clearTimeout);
  beat.clicks.forEach(gain => gain.disconnect());
  beat = null;
  showBeat(-1);
}

// Đèn nhịp: 4 chấm, chấm của phách hiện tại sáng lên. i < 0 là tắt hết.
function showBeat(i) {
  $('beatLabel').textContent = i < 0 ? 'Chờ gõ nhịp' : i < METER ? 'Nghe 4 tiếng gõ' : 'Đánh';
  [...$('beats').querySelectorAll('i')].forEach((dot, k) => dot.classList.toggle('on', i >= 0 && k === i % METER));
}

function finishCount() {
  const step = currentStep();
  const { t0, dur, on, off } = beat;
  const now = performance.now();
  stopCount();

  let at = 0, early = 0, late = 0, short = 0;
  const offBeat = step.seq.map(() => 0);
  step.seq.forEach((note, i) => {
    if (on[i] !== undefined) {
      const error = (on[i] - (t0 + at * dur)) / dur; // lệch bao nhiêu phách
      if (error < -BEAT_TOLERANCE) early++;
      else if (error > BEAT_TOLERANCE) late++;
      const heldFor = (off[i] === undefined ? now : off[i]) - on[i];
      const cutShort = note.beats >= 2 && heldFor < note.beats * dur * 0.6;
      if (cutShort) short++;
      if (Math.abs(error) > BEAT_TOLERANCE || cutShort) offBeat[i] = 1;
    }
    at += note.beats;
  });

  const count = step.seq.length;
  let line = '';
  if (Object.keys(on).length < count) line = 'beat-lost';
  else if (misses.some(Boolean)) line = 'beat-notes';
  else if (early + late > count / 4) line = early >= late * 2 ? 'beat-early' : late >= early * 2 ? 'beat-late' : 'beat-uneven';
  else if (short) line = 'beat-short';

  if (!line) {
    locked = true;
    if (!marks) journal.beat = true; // trúng nhịp ngay lần đầu
    journal[marks ? 'slip' : 'fix'][step.line] = Date.now();
    logStep();
    render();
    tell(`beat-good-${(praiseIdx++ % 2) + 1}`, 'good', later(nextStep));
    return;
  }
  marks = line === 'beat-notes' ? misses : offBeat;
  faults++;
  journal.slip[step.line] = Date.now();
  misses = misses.map(() => 0);
  pos = 0;
  render();
  tell(line, 'bad', later(startCount)); // nói xong thì gõ nhịp lại cho đánh lần nữa
}

function playDemo() {
  stopDemo();
  const step = currentStep();
  const dur = step.bpm ? beatMs(step) : 550; // mili giây mỗi phách
  let at = 0;
  for (const note of step.seq) {
    const length = note.beats * dur;
    demoTimers.push(setTimeout(() => {
      for (const midi of note.midis) {
        tone(midi, length / 1000);
        flash(midi, 'press', length * 0.8);
      }
    }, at));
    at += length;
  }
  if (step.bpm) demoTimers.push(setTimeout(later(startCount), at + 600)); // nghe mẫu xong thì gõ nhịp cho đánh
}
function stopDemo() {
  demoTimers.forEach(clearTimeout);
  demoTimers = [];
}

// ---------- Vẽ màn hình ----------
function setFeedback(text, kind = '') {
  $('feedback').textContent = text;
  $('feedback').className = kind;
}

// Hiện một câu của thầy lên màn hình và nói câu đó.
function tell(line, kind, then) {
  setFeedback(LINES[line], kind);
  say(line, then);
}

function svg(tag, attrs, text) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const name in attrs) el.setAttribute(name, attrs[name]);
  if (text) el.textContent = text;
  return el;
}

// Hàng 3 ngôi sao, tô vàng `count` ngôi đầu.
function starRow(count) {
  const row = document.createElement('span');
  row.className = 'stars';
  row.dataset.stars = count;
  row.setAttribute('aria-label', `${count} trên 3 sao`);
  for (let i = 0; i < 3; i++) {
    const star = svg('svg', { class: i < count ? 'star on' : 'star', viewBox: '0 0 20 20' });
    star.append(svg('path', { d: 'M10 1.6l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L1.4 7.9l6-.8z' }));
    row.append(star);
  }
  return row;
}

// Số ngón của nốt thứ i trong câu. Bước kiểm tra thì giấu, tới khi bấm trật nốt đó hai lần mới gợi ý.
const hinted = (step, i) => !step.quiz || (i === pos && misses[i] >= 2);
const fingersOf = (step, i) => (hinted(step, i) ? { ...FINGERS[step.hand], ...step.seq[i].fingers } : {});

// Trạng thái của nốt thứ i trong câu, dùng chung cho dải tên nốt và khuông nhạc.
function noteState(i) {
  let state = '';
  if (locked || i < pos) state = 'done';
  else if (i === pos) state = 'now';
  if (misses[i] || (marks && marks[i])) state += ' miss';
  return state;
}

// Dấu thăng hoặc dấu giáng, vẽ ngay bên trái đầu nốt.
function accidental(mark, x, y) {
  const d = mark === '#'
    ? `M${x - 2} ${y - 9}V${y + 10}M${x + 2} ${y - 10}V${y + 9}M${x - 5} ${y - 2}L${x + 5} ${y - 5}M${x - 5} ${y + 5}L${x + 5} ${y + 2}`
    : `M${x - 3} ${y - 14}V${y + 5}C${x + 4} ${y + 2} ${x + 5} ${y - 4} ${x - 3} ${y - 2}`;
  return svg('path', { class: 'mark', d });
}

// Khuông nhạc cho một câu. Một tay thì vẽ một khuông: khoá Sol cho tay phải, khoá Fa cho tay trái. Câu có cả hai tay
// thì vẽ khuông nhạc đôi, nốt dưới Đô giữa nằm ở khuông khoá Fa. Mỗi bậc (đường kẻ hoặc khe) cách nhau 5 đơn vị,
// đường kẻ dưới cùng của khuông trên nằm ở y = 80. Dưới mỗi khuông là tên nốt kèm số ngón, nốt cao ghi trước.
// Trả về hình vẽ, bề ngang bản vẽ và vị trí ngang của nốt đang chờ.
function drawStaff(step) {
  const two = step.hand === 'B';
  const low = two && step.seq.some(note => note.midis.some(midi => midi < 60));
  const high = two && step.seq.some(note => note.midis.some(midi => midi >= 60));
  const staves = low && high
    ? [{ bass: false, own: midi => midi >= 60 }, { bass: true, own: midi => midi < 60 }]
    : [{ bass: step.hand === 'L' || low, own: () => true }];

  // Vị trí ngang và phách bắt đầu của từng lần bấm; vạch nhịp sau mỗi ô 4 phách
  const xs = [], starts = [], bars = [];
  let x = 92, inBar = 0, total = 0;
  step.seq.forEach((note, i) => {
    xs.push(x);
    starts.push(total);
    total += note.beats;
    x += 26 + 14 * note.beats;
    inBar += note.beats;
    if (inBar >= METER && i < step.seq.length - 1) {
      bars.push(x - 8);
      inBar = 0;
      x += 8;
    }
  });
  const width = x + 6;
  bars.push(width - 2);

  // Hình dạng các nốt của một khuông trong lần bấm thứ i, tính theo toạ độ riêng của khuông đó.
  const shapeOf = (staff, i) => {
    const note = step.seq[i];
    const midis = note.midis.filter(staff.own); // từ thấp lên cao
    if (!midis.length) return null;
    // Khuông nhạc đôi: nốt ngân tới lần bấm kế của cùng khuông (không quá vạch nhịp), như hợp âm tay trái giữ suốt ô.
    let beats = note.beats;
    if (staves.length > 1) {
      const next = step.seq.findIndex((other, k) => k > i && other.midis.some(staff.own));
      const barEnd = (Math.floor(starts[i] / METER) + 1) * METER;
      beats = Math.min(next < 0 ? total : starts[next], barEnd) - starts[i];
    }
    const bottom = staff.bass ? 18 : 30; // bậc của đường kẻ dưới cùng: Sol 2 với khoá Fa, Mi 4 với khoá Sol
    const ys = midis.map(midi => 80 - (note.spell[midi].degree - bottom) * 5);
    const highest = ys[ys.length - 1], lowest = ys[0];
    const up = (highest + lowest) / 2 > 60; // đuôi quay lên khi nốt nằm ở nửa dưới khuông
    const tip = beats < 4 ? (up ? highest - 30 : lowest + 30) : null; // nốt tròn (4 phách) không có đuôi
    const marked = midis.some(midi => note.spell[midi].mark);
    return { note, midis, beats, ys, highest, lowest, up, tip, at: xs[i], above: Math.min(highest - (marked ? 15 : 5), up && tip !== null ? tip : highest) };
  };

  // Xếp các khuông từ trên xuống: tên nốt nằm ngay dưới nốt thấp nhất và đuôi nốt dài nhất của khuông,
  // khuông kế nằm ngay dưới hàng tên đó.
  let height = 0;
  for (const staff of staves) {
    staff.shapes = step.seq.map((note, i) => shapeOf(staff, i));
    const drawn = staff.shapes.filter(Boolean);
    staff.ceiling = Math.min(staff.bass ? 38 : 10, ...drawn.map(shape => shape.above)); // đỉnh khoá nhạc, hoặc nốt nhô lên trên khuông
    staff.labelY = Math.max(96, ...drawn.map(shape => Math.max(shape.lowest + 5, !shape.up && shape.tip !== null ? shape.tip : 0) + 11));
    staff.top = staff === staves[0] ? 0 : height + 4 - staff.ceiling; // khuông này nằm thấp hơn khuông đầu chừng này
    height = staff.top + staff.labelY + 11 * (Math.max(...drawn.map(shape => shape.midis.length)) - 1) + 3;
  }
  height += 8;
  const head = staves[0].ceiling - 4; // cắt bỏ khoảng trống phía trên
  const foot = staves[staves.length - 1].top + 80; // đường kẻ dưới cùng của cả bản

  // Cỡ trên màn hình do CSS định từ bề ngang và bề cao bản vẽ.
  const root = svg('svg', { class: 'staff', viewBox: `0 ${head} ${width} ${height - head}`, style: `--units: ${width}; --tall: ${height - head}` });
  for (const staff of staves) {
    for (let y = 40; y <= 80; y += 10) root.append(svg('line', { class: 'rule', x1: 2, x2: width - 2, y1: y + staff.top, y2: y + staff.top }));
    root.append(svg('path', { class: 'clef', d: staff.bass ? CLEF.fa : CLEF.sol, transform: `translate(8 ${84 + staff.top}) scale(.054 -.054)` }));
    for (const y of [59, 79]) root.append(svg('text', { class: 'meter', x: 62, y: y + staff.top }, METER)); // số chỉ nhịp 4/4
  }
  if (staves.length > 1) bars.push(2); // khuông nhạc đôi: hai khuông nối nhau ở mép trái
  for (const at of bars) root.append(svg('line', { class: 'bar', x1: at, x2: at, y1: 40, y2: foot }));

  const groups = step.seq.map((note, i) => svg('g', { class: `note ${noteState(i)}` }));
  for (const staff of staves) {
    staff.shapes.forEach((shape, i) => {
      if (!shape) return;
      const { note, midis, beats, up, at } = shape;
      const group = groups[i];
      const ys = shape.ys.map(y => y + staff.top);
      const highest = ys[ys.length - 1], lowest = ys[0];
      for (let line = staff.top + 90; line <= lowest; line += 10) group.append(svg('line', { class: 'ledger', x1: at - 10, x2: at + 10, y1: line, y2: line }));
      for (let line = staff.top + 30; line >= highest; line -= 10) group.append(svg('line', { class: 'ledger', x1: at - 10, x2: at + 10, y1: line, y2: line }));
      // Đầu nốt xếp từ phía gốc đuôi. Hai nốt sát bậc nhau thì một nốt lệch qua bên kia đuôi.
      const order = up ? [...ys.keys()] : [...ys.keys()].reverse();
      let lastY = null;
      for (const k of order) {
        const shifted = lastY !== null && Math.abs(ys[k] - lastY) === 5;
        const cx = shifted ? at + (up ? 11.4 : -11.4) : at;
        lastY = shifted ? null : ys[k];
        // Hình nốt: đầu đặc là nốt ngắn, đầu rỗng từ 2 phách.
        group.append(svg('ellipse', { class: beats >= 2 ? 'head hollow' : 'head', cx, cy: ys[k], rx: 6.2, ry: 4.4, transform: `rotate(-20 ${cx} ${ys[k]})` }));
        if (note.spell[midis[k]].mark) group.append(accidental(note.spell[midis[k]].mark, cx - 14, ys[k]));
        if (beats === 1.5 || beats === 3) group.append(svg('circle', { class: 'dot', cx: cx + 12, cy: (ys[k] - staff.top) % 10 === 0 ? ys[k] - 5 : ys[k], r: 1.9 }));
      }
      if (shape.tip !== null) {
        const stemX = up ? at + 5.7 : at - 5.7;
        const tip = shape.tip + staff.top;
        group.append(svg('line', { class: 'stem', x1: stemX, x2: stemX, y1: up ? lowest : highest, y2: tip }));
        if (beats < 1) group.append(svg('path', { class: 'flag', d: `M${stemX} ${tip} q10 ${up ? 7 : -7} 5 ${up ? 19 : -19}` }));
      }
      if (hinted(step, i)) {
        const fingers = fingersOf(step, i);
        [...midis].reverse().forEach((midi, row) => {
          const label = svg('text', { class: 'name', x: at, y: staff.top + staff.labelY + 11 * row }, note.spell[midi].name);
          if (fingers[midi]) label.append(svg('tspan', { class: 'fingering', dx: 2 }, fingers[midi]));
          group.append(label);
        });
      }
    });
  }
  step.seq.forEach((note, i) => {
    groups[i].append(svg('line', { class: 'missmark', x1: xs[i] - 7, x2: xs[i] + 7, y1: height - 4, y2: height - 4 }));
    root.append(groups[i]);
  });
  return { root, width, nowX: xs[pos] || 0 };
}

function render() {
  const total = lesson.steps.length;
  const finished = stepIdx >= total;
  const step = lesson.steps[stepIdx];

  $('lessonTitle').textContent = lesson.title;
  if (finished) $('stepCount').textContent = 'Hoàn thành';
  else if (lesson.review) $('stepCount').textContent = `Câu ${stepIdx + 1}/${total}, từ bài ${step.from}`;
  else $('stepCount').textContent = `Bước ${stepIdx + 1}/${total}`;
  $('progressFill').style.width = `${(stepIdx / total) * 100}%`;
  $('practice').hidden = finished;
  $('controls').hidden = finished;
  $('endPanel').hidden = !finished;

  let target = null;
  let lit = [];
  if (finished) {
    const wrongText = wrongTotal ? `bạn bấm sai ${wrongTotal} lần` : 'bạn không bấm sai nốt nào';
    $('endText').textContent = lesson.end;
    $('endStars').hidden = !!lesson.review;
    $('again').hidden = !!lesson.review;
    if (lesson.review) {
      $('endStats').textContent = `Bạn ôn xong ${total} câu, ${wrongText}.`;
      $('nextLesson').textContent = 'Học bài mới';
      $('nextLesson').hidden = !COURSE.some(item => !finishedIds.includes(item.id));
    } else {
      const got = earnedStars();
      const allowed = Math.floor(targetCount(lesson) / 19); // số lần trật tối đa mà vẫn đạt 95%
      let tip = '';
      if (skipped) tip = ' Bài có bước bỏ qua nên chỉ tính 1 sao.';
      else if (got < 3) tip = ` Muốn đủ 3 sao thì cả bài ${allowed ? `trật không quá ${allowed} lần` : 'không trật lần nào'}.`;
      $('endStars').replaceChildren(starRow(got));
      $('endStats').textContent = `Cả bài ${wrongText}.${tip}`;
      $('nextLesson').textContent = 'Bài tiếp theo';
      $('nextLesson').hidden = COURSE.indexOf(lesson) === COURSE.length - 1;
    }
  } else {
    $('handTag').textContent = HAND_NAME[step.hand] || '';
    $('say').textContent = step.text;
    $('demo').hidden = !step.seq || !!step.quiz;
    $('repeat').hidden = UNVOICED.has(step.line); // bước chưa có giọng thì không có gì để nghe lại
    $('beats').hidden = !step.bpm;
    $('tempo').textContent = `Tốc độ ${Math.round(tempo * 100)}%`;

    // Câu nhạc hiện bằng khuông nhạc (bài dạy đọc nốt) hoặc bằng dải tên nốt.
    const onStaff = step.staff && step.seq;
    $('staff').hidden = !onStaff;
    $('strip').hidden = !!onStaff;
    if (onStaff) {
      const { root, nowX, width } = drawStaff(step);
      $('staff').replaceChildren(root);
      const scale = root.getBoundingClientRect().width / width;
      $('staff').scrollLeft = nowX * scale - $('staff').clientWidth / 2; // giữ nốt đang chờ ở giữa khung
    } else {
      $('strip').replaceChildren(...(step.seq || []).map((note, i) => {
        const chip = document.createElement('li');
        chip.style.setProperty('--beats', note.beats);
        chip.className = noteState(i);
        const fingers = fingersOf(step, i);
        for (const midi of note.midis) {
          const part = document.createElement('span');
          part.className = 'part';
          part.innerHTML = '<b></b><small></small>';
          part.firstChild.textContent = note.spell[midi].name;
          part.lastChild.textContent = fingers[midi] || '';
          chip.append(part);
        }
        return chip;
      }));
      // Câu dài có thể tràn khung: dải nốt tự cuộn theo từng hàng, vì tay người học đang ở trên đàn.
      // Hàng ngay trên nốt đang chờ nằm sát mép trên, nên không hàng nào bị cắt ngang ở mép đó.
      const now = $('strip').querySelector('.now');
      if (now) {
        const above = [...$('strip').children].filter(chip => chip.offsetTop < now.offsetTop).pop();
        const fits = above && now.offsetTop + now.offsetHeight - above.offsetTop <= $('strip').clientHeight;
        $('strip').scrollTop = fits ? above.offsetTop : now.offsetTop;
      }
    }

    target = step.seq && step.seq[pos];
    if (locked || (step.bpm && !beat)) lit = [];
    else if (step.pc) lit = [...keys.keys()].filter(midi => step.pc.includes(midi % 12));
    else if (target && (!step.quiz || misses[pos] >= 2)) lit = target.midis;
  }

  const fingers = { ...FINGERS[step && step.hand], ...(target && target.fingers) };
  for (const [midi, key] of keys) {
    const on = lit.includes(midi);
    key.classList.toggle('target', on);
    key.firstChild.textContent = (on && fingers[midi]) || '';
  }
}

// Bài học từ trước khi có chấm sao thì tính 1 sao.
const starsOf = item => (finishedIds.includes(item.id) ? journal.stars[item.id] || 1 : 0);
const starTotal = () => COURSE.reduce((sum, item) => sum + starsOf(item), 0);

const keyName = midi => `${noteName(midi)} ${Math.floor(midi / 12) - 1}`;

// Trang Hành trình: còn bao xa tới đích, chuỗi ngày tập, thành tựu, và cây đàn.
function renderProfile() {
  const total = COURSE.length;
  const done = COURSE.filter(item => finishedIds.includes(item.id)).length;
  $('goalText').textContent = done === total
    ? `Bạn học hết ${total} bài đang có rồi đó!`
    : `Bạn học được ${done} trên ${total} bài. Còn ${total - done} bài nữa là xong khoá.`;
  $('starText').textContent = `Bạn có ${starTotal()} trên ${total * 3} sao. Đánh lại một bài cho ít trật hơn là được thêm sao.`;
  $('goalFill').style.width = `${(done / total) * 100}%`;
  $('chapterBars').replaceChildren(...[...new Set(LESSONS.map(item => item.chapter))].map(chapter => {
    const all = LESSONS.filter(item => item.chapter === chapter);
    const got = all.filter(item => finishedIds.includes(item.id)).length;
    const row = document.createElement('li');
    row.innerHTML = '<span></span><span class="count"></span><div class="meter"><span></span></div>';
    row.children[0].textContent = chapter;
    row.children[1].textContent = COURSE.some(item => item.chapter === chapter) ? `${got}/${all.length} bài` : `sắp mở, ${all.length} bài`;
    row.querySelector('.meter span').style.width = `${(got / all.length) * 100}%`;
    return row;
  }));

  const run = streak();
  const todayDone = !!journal.days[dayKey()];
  if (!run) $('streakText').textContent = 'Bạn chưa có chuỗi nào. Hôm nay đánh xong một bước thôi là bắt đầu.';
  else if (!todayDone) $('streakText').textContent = `Chuỗi của bạn đang là ${run} ngày. Hôm nay chưa tập, đánh một bước để giữ chuỗi nha.`;
  else $('streakText').textContent = `Bạn tập ${run} ngày liền rồi. Kỷ lục của bạn là ${journal.best} ngày.`;
  $('week').replaceChildren(...[-6, -5, -4, -3, -2, -1, 0].map(shift => {
    const d = new Date();
    d.setDate(d.getDate() + shift);
    const cell = document.createElement('li');
    cell.textContent = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()];
    if (journal.days[dayKey(shift)]) cell.classList.add('on');
    if (!shift) cell.classList.add('today');
    return cell;
  }));

  $('badges').replaceChildren(...achievements().map(item => {
    const badge = document.createElement('li');
    badge.innerHTML = '<span class="stamp"></span><b></b><small></small>';
    badge.children[0].textContent = item.stamp;
    if (item.stamp.length > 2) badge.children[0].classList.add('long');
    badge.children[1].textContent = item.title;
    badge.children[2].textContent = item.how;
    if (item.got) badge.classList.add('got');
    return badge;
  }));

  const facts = [
    ['Tên đàn', midiName || 'Chưa nối đàn, đang dùng phím trên màn hình'],
    ['Dải phím đã bấm', journal.low
      ? `${keyName(journal.low)} tới ${keyName(journal.high)}, ${journal.high - journal.low + 1} phím`
      : 'Chưa có. Nối đàn rồi bấm phím thấp nhứt và phím cao nhứt để app đếm số phím.'],
    ['Số nốt đã bấm', String(totals().notes)],
    ['Bấm trúng', totals().notes ? `${Math.round((totals().right / totals().notes) * 100)}%` : 'Chưa có'],
  ];
  $('piano').replaceChildren(...facts.flatMap(([name, value]) => {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = name;
    dd.textContent = value;
    return [dt, dd];
  }));

  $('syncOn').hidden = !syncCode;
  $('syncOffBox').hidden = !!syncCode;
  $('syncShown').textContent = prettyCode(syncCode);
  $('syncNote').textContent = syncNote;
}

function renderHome() {
  // Bài tập hôm nay: ôn vài câu cũ rồi học bài mới
  const plan = buildReview();
  const next = COURSE.find(item => !finishedIds.includes(item.id));
  if (!plan.steps.length) {
    $('todayText').textContent = 'Bạn chưa học bài nào. Mình bắt đầu từ bài 1 nha.';
    $('todayGo').textContent = 'Học bài 1';
  } else {
    const done = journal.daily === dayKey() ? 'Hôm nay bạn ôn rồi đó, muốn ôn thêm thì cứ bấm. ' : '';
    const what = plan.weak ? `Ôn ${plan.steps.length} câu bạn từng vấp` : `Ôn ${plan.steps.length} bài cũ cho khỏi quên`;
    $('todayText').textContent = `${done}${what}${next ? `, xong thì học bài mới: ${next.title}` : ''}.`;
    $('todayGo').textContent = 'Bắt đầu ôn';
  }
  const badges = achievements();
  $('jStreak').textContent = streak();
  $('jDone').textContent = `${COURSE.filter(item => finishedIds.includes(item.id)).length}/${COURSE.length}`;
  $('jBadges').textContent = `${badges.filter(item => item.got).length}/${badges.length}`;
  const rows = [];
  COURSE.forEach((item, i) => {
    if (i === 0 || item.chapter !== COURSE[i - 1].chapter) {
      const heading = document.createElement('li');
      heading.className = 'chapter';
      heading.textContent = item.chapter;
      rows.push(heading);
    }
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.innerHTML = '<span class="num"></span><span class="what"><span class="title"></span><span class="blurb"></span></span><span class="state"></span>';
    button.querySelector('.num').textContent = i + 1;
    button.querySelector('.title').textContent = item.title;
    button.querySelector('.blurb').textContent = item.blurb;
    if (item.voice === false) {
      const tag = document.createElement('span');
      tag.className = 'novoice';
      tag.textContent = 'Chưa có giọng đọc';
      button.querySelector('.what').append(tag);
    }
    if (finishedIds.includes(item.id)) button.querySelector('.state').append(starRow(starsOf(item)));
    button.addEventListener('click', () => openLesson(i));
    row.append(button);
    rows.push(row);
  });
  $('lessonList').replaceChildren(...rows);
}

// ---------- Khởi động ----------
buildKeyboard();
renderHome();
connectMidi();
sync();

$('back').addEventListener('click', goHome);
$('journey').addEventListener('click', () => {
  $('home').hidden = true;
  $('profile').hidden = false;
  renderProfile();
  scrollTo(0, 0);
  sync(); // lấy tiến độ mới nhất từ máy kia
});
$('syncNew').addEventListener('click', async () => {
  $('syncNew').disabled = true;
  await createSyncCode();
  $('syncNew').disabled = false;
  renderProfile();
});
$('syncJoin').addEventListener('submit', async event => {
  event.preventDefault();
  $('syncError').textContent = 'Đang tìm mã...';
  $('syncError').textContent = await joinSyncCode($('syncInput').value);
  renderProfile();
});
$('syncOff').addEventListener('click', () => {
  setSyncCode('');
  syncNote = '';
  renderProfile();
});
$('profileBack').addEventListener('click', () => {
  $('profile').hidden = true;
  $('home').hidden = false;
  renderHome();
});
$('repeat').addEventListener('click', () => {
  if (locked) return;
  run++; // bỏ lời hẹn cũ, kẻo máy gõ nhịp chen vào lúc thầy đang nói lại
  stopDemo();
  stopCount();
  render();
  introduce();
});
$('demo').addEventListener('click', () => {
  run++;
  stopCount();
  render();
  playDemo();
});
$('tempo').addEventListener('click', () => {
  tempo = TEMPOS[(TEMPOS.indexOf(tempo) + 1) % TEMPOS.length];
  localStorage.setItem('piano.tempo', tempo);
  if (locked) return render();
  run++; // đổi tốc độ thì máy gõ nhịp lại từ đầu, không chờ thầy nói hết
  player.pause();
  stopDemo();
  startCount();
});
$('skip').addEventListener('click', () => {
  skipped = true;
  nextStep();
});
$('again').addEventListener('click', () => startLesson(lesson));
$('nextLesson').addEventListener('click', () => {
  // Sau buổi ôn thì học bài chưa học đầu tiên; sau một bài thường thì học bài kế nó.
  startLesson(lesson.review ? COURSE.find(item => !finishedIds.includes(item.id)) : COURSE[COURSE.indexOf(lesson) + 1]);
});
$('todayGo').addEventListener('click', () => {
  const plan = buildReview();
  if (!plan.steps.length) return openLesson(0);
  startLesson({ id: 'on-tap', review: true, title: 'Bài tập hôm nay', steps: plan.steps, end: LINES['retry-ok'], endLine: 'retry-ok' });
});
for (const chip of document.querySelectorAll('.chip')) {
  chip.addEventListener('click', () => $('midiHelp').showModal());
}
$('retryMidi').addEventListener('click', () => {
  connectMidi();
  $('midiHelp').close();
});
$('closeHelp').addEventListener('click', () => $('midiHelp').close());
