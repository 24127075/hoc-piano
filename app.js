const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const WHITE_STEP = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]; // bậc của nốt trong quãng tám, dùng để đặt nốt lên khuông nhạc
const FINGERS = {
  R: { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 },
  L: { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 },
};
FINGERS.B = { ...FINGERS.L, ...FINGERS.R }; // bài hai tay
const HAND_NAME = { R: 'Tay phải', L: 'Tay trái', B: 'Hai tay' };
const LOW = 47, HIGH = 72;  // bàn phím trên màn hình: Si 2 đến Đô 5
const METER = 4;            // mọi bài đều nhịp 4 phách
const BEAT_TOLERANCE = 0.3; // bấm lệch quá chừng này của một phách thì tính là sớm hoặc trễ
const STAFF_SCALE = 1.4;    // khuông nhạc vẽ to hơn kích thước gốc chừng này cho dễ đọc

const $ = id => document.getElementById(id);
const noteName = midi => NAMES[midi % 12];
const isBlack = midi => [1, 3, 6, 8, 10].includes(midi % 12);

// 'E4:2' -> một nốt ngân 2 phách; 'C3+E3+G3' -> các nốt bấm cùng lúc; 'F3/2' -> ghi rõ số ngón
function parseNotes(text) {
  return text.split(' ').map(token => {
    const [together, beats] = token.split(':');
    const midis = [];
    const fingers = {};
    for (const part of together.split('+')) {
      const [, letter, octave, finger] = part.match(/^([A-G])(\d)(?:\/(\d))?$/);
      const midi = SEMITONE[letter] + 12 * (+octave + 1);
      midis.push(midi);
      if (finger) fingers[midi] = +finger;
    }
    return { midis, fingers, beats: +beats || 1 };
  });
}
for (const lesson of LESSONS) {
  for (const step of lesson.steps) if (step.notes) step.seq = parseNotes(step.notes);
}

// ---------- Giọng nói: phát tệp thu sẵn audio/<mã>.mp3 ----------
// Dùng một phần tử audio duy nhất: lần phát đầu nằm trong cú chạm chọn bài, nhờ vậy
// iPhone và iPad cho phép các lần phát sau (do nốt đàn kích hoạt) mà không cần chạm.
const player = new Audio();

// Nói câu có mã `id`. `then` chạy khi nói xong; nếu tệp không phát được thì chạy sau
// một khoảng chờ ước theo độ dài câu.
function say(id, then) {
  let fired = false;
  const done = () => {
    if (fired) return;
    fired = true;
    if (then) then();
  };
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
    key.dataset.pc = midi % 12;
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
function setMidi(state, deviceName) {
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
          if (kind === 0x90 && velocity > 0) noteOn(note);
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

// ---------- Giữ màn hình sáng khi đang học ----------
let wakeLock;
async function keepAwake() {
  try {
    wakeLock = await navigator.wakeLock.request('screen');
  } catch (e) { /* máy không hỗ trợ */ }
}
document.addEventListener('visibilitychange', () => {
  if (lesson && document.visibilityState === 'visible') keepAwake();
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
let beat = null;     // lượt đánh theo máy gõ nhịp đang chạy (xem startCount)

const currentStep = () => lesson.steps[stepIdx];
const stepLine = () => `${lesson.id}-${stepIdx + 1}`;
// Bọc một việc sẽ làm sau: chỉ làm nếu người học vẫn đang ở đúng chỗ đó.
const later = action => {
  const thisRun = run;
  return () => {
    if (thisRun === run) action();
  };
};

function openLesson(index) {
  lesson = LESSONS[index];
  stepIdx = 0;
  wrongTotal = 0;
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
  if (!finishedIds.includes(lesson.id)) finishedIds.push(lesson.id);
  try {
    localStorage.setItem('piano.done', JSON.stringify(finishedIds));
  } catch (e) { /* xem ghi chú ở trên */ }
  render();
  say(`${lesson.id}-end`);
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
  if (!step.quiz && step.seq.length > 1) return `wrong-${NOTE_SLUG[want % 12]}`; // phím đang sáng, chỉ cần nhắc tên nốt
  if (midi % 12 === want % 12) return midi < want ? 'low' : 'high';
  return `${midi < want ? 'right' : 'left'}-${NOTE_SLUG[want % 12]}`;
}

function completeStep(step) {
  const bad = misses.flatMap((count, i) => (count ? [i] : []));
  // Đánh hết một câu nhưng có vấp: chỉ ra chỗ sai rồi cho đánh lại cả câu.
  if (step.seq && step.seq.length > 1 && bad.length) {
    let line = 'review-some';
    if (bad.length > 3) line = 'review-many';
    else if (bad.length === 1 && step.seq[bad[0]].midis.length === 1) line = `review-${NOTE_SLUG[step.seq[bad[0]].midis[0] % 12]}`;
    marks = misses;
    misses = misses.map(() => 0);
    pos = 0;
    tell(line, 'bad');
    render();
    return;
  }
  locked = true;
  render();
  tell(marks ? 'retry-ok' : `praise-${(praiseIdx++ % 4) + 1}`, 'good', later(nextStep));
}

// ---------- Đánh theo máy gõ nhịp ----------
// Máy gõ 4 tiếng chuẩn bị rồi gõ tiếp suốt câu nhạc. Hết câu, app so giờ bấm từng nốt
// với giờ lẽ ra phải bấm, rồi khen hoặc nói bị gì và cho đánh lại.
function startCount() {
  stopCount();
  const step = currentStep();
  const dur = 60000 / step.bpm; // mili giây mỗi phách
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
  $('beatLabel').textContent = i < 0 ? 'Chờ máy gõ nhịp' : i < METER ? 'Nghe 4 tiếng gõ' : 'Đánh';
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
    render();
    tell(`beat-good-${(praiseIdx++ % 2) + 1}`, 'good', later(nextStep));
    return;
  }
  marks = line === 'beat-notes' ? misses : offBeat;
  misses = misses.map(() => 0);
  pos = 0;
  render();
  tell(line, 'bad', later(startCount)); // nói xong thì gõ nhịp lại cho đánh lần nữa
}

function playDemo() {
  stopDemo();
  const step = currentStep();
  const dur = step.bpm ? 60000 / step.bpm : 550; // mili giây mỗi phách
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

// Trạng thái của nốt thứ i trong câu, dùng chung cho dải tên nốt và khuông nhạc.
function noteState(i) {
  let state = '';
  if (locked || i < pos) state = 'done';
  else if (i === pos) state = 'now';
  if (misses[i] || (marks && marks[i])) state += ' miss';
  return state;
}

// Khuông nhạc cho một câu một bè. Mỗi bậc (đường kẻ hoặc khe) cách nhau 5 đơn vị,
// đường kẻ dưới cùng nằm ở y = 80. Trả về hình vẽ và vị trí ngang của nốt đang chờ.
function drawStaff(step) {
  const bass = lesson.hand === 'L';
  const bottom = bass ? 18 : 30; // bậc của đường kẻ dưới cùng: Sol 2 với khoá Fa, Mi 4 với khoá Sol
  const degree = midi => (Math.floor(midi / 12) - 1) * 7 + WHITE_STEP[midi % 12];
  const notes = svg('g');
  let x = 66, inBar = 0, nowX = 0;

  step.seq.forEach((note, i) => {
    const y = 80 - (degree(note.midis[0]) - bottom) * 5;
    const group = svg('g', { class: `note ${noteState(i)}`, 'data-pc': note.midis[0] % 12 });
    if (i === pos) nowX = x;
    for (let line = 90; line <= y; line += 10) group.append(svg('line', { class: 'ledger', x1: x - 10, x2: x + 10, y1: line, y2: line }));
    for (let line = 30; line >= y; line -= 10) group.append(svg('line', { class: 'ledger', x1: x - 10, x2: x + 10, y1: line, y2: line }));
    // Hình nốt: đầu đặc là nốt ngắn, đầu rỗng từ 2 phách; nốt tròn (4 phách) không có đuôi.
    group.append(svg('ellipse', { class: note.beats >= 2 ? 'head hollow' : 'head', cx: x, cy: y, rx: 6.2, ry: 4.4, transform: `rotate(-20 ${x} ${y})` }));
    if (note.beats < 4) {
      const up = y > 60;
      const stemX = up ? x + 5.7 : x - 5.7;
      const tip = up ? y - 30 : y + 30;
      group.append(svg('line', { class: 'stem', x1: stemX, x2: stemX, y1: y, y2: tip }));
      if (note.beats < 1) group.append(svg('path', { class: 'flag', d: `M${stemX} ${tip} q10 ${up ? 7 : -7} 5 ${up ? 19 : -19}` }));
    }
    if (note.beats === 1.5 || note.beats === 3) group.append(svg('circle', { class: 'dot', cx: x + 12, cy: y % 10 === 0 ? y - 5 : y, r: 1.9 }));
    if (!step.quiz) group.append(svg('text', { class: 'name', x, y: 127 }, noteName(note.midis[0])));
    group.append(svg('line', { class: 'missmark', x1: x - 7, x2: x + 7, y1: 135, y2: 135 }));
    notes.append(group);

    x += 26 + 14 * note.beats;
    inBar += note.beats;
    if (inBar >= METER && i < step.seq.length - 1) { // vạch nhịp sau mỗi ô 4 phách
      notes.append(svg('line', { class: 'bar', x1: x - 8, x2: x - 8, y1: 40, y2: 80 }));
      inBar = 0;
      x += 8;
    }
  });

  const width = x + 6;
  const root = svg('svg', { class: 'staff', width: width * STAFF_SCALE, height: 140 * STAFF_SCALE, viewBox: `0 0 ${width} 140` });
  for (let y = 40; y <= 80; y += 10) root.append(svg('line', { class: 'rule', x1: 2, x2: width - 2, y1: y, y2: y }));
  root.append(svg('line', { class: 'bar', x1: width - 2, x2: width - 2, y1: 40, y2: 80 }));
  root.append(svg('text', { class: 'clef', x: 8, y: 84 }, bass ? '\u{1D122}' : '\u{1D11E}'));
  root.append(notes);
  return { root, nowX };
}

function render() {
  const total = lesson.steps.length;
  const finished = stepIdx >= total;
  const step = lesson.steps[stepIdx];

  $('lessonTitle').textContent = lesson.title;
  $('stepCount').textContent = finished ? 'Hoàn thành' : `Bước ${stepIdx + 1}/${total}`;
  $('progressFill').style.width = `${(stepIdx / total) * 100}%`;
  $('practice').hidden = finished;
  $('controls').hidden = finished;
  $('endPanel').hidden = !finished;

  let target = null;
  let lit = [];
  if (finished) {
    $('endText').textContent = lesson.end;
    $('endStats').textContent = wrongTotal ? `Cả bài bạn bấm sai ${wrongTotal} lần.` : 'Cả bài bạn không bấm sai nốt nào.';
    $('nextLesson').hidden = LESSONS.indexOf(lesson) === LESSONS.length - 1;
  } else {
    $('handTag').textContent = HAND_NAME[lesson.hand] || '';
    $('say').textContent = step.text;
    $('demo').hidden = !step.seq || !!step.quiz;
    $('beats').hidden = !step.bpm;

    // Câu nhạc hiện bằng khuông nhạc (bài dạy đọc nốt) hoặc bằng dải tên nốt.
    const onStaff = lesson.staff && step.seq;
    $('staff').hidden = !onStaff;
    $('strip').hidden = !!onStaff;
    if (onStaff) {
      const { root, nowX } = drawStaff(step);
      $('staff').replaceChildren(root);
      $('staff').scrollLeft = nowX * STAFF_SCALE - $('staff').clientWidth / 2; // giữ nốt đang chờ ở giữa khung
    } else {
      $('strip').replaceChildren(...(step.seq || []).map((note, i) => {
        const chip = document.createElement('li');
        chip.textContent = note.midis.map(noteName).join(' · ');
        chip.style.setProperty('--beats', note.beats);
        chip.className = noteState(i);
        if (note.midis.length === 1) chip.dataset.pc = note.midis[0] % 12;
        return chip;
      }));
      // Câu dài có thể tràn khung: luôn giữ nốt đang chờ trong tầm nhìn, vì tay người học đang ở trên đàn.
      const now = $('strip').querySelector('.now');
      if (now) now.scrollIntoView({ block: 'nearest' });
    }

    target = step.seq && step.seq[pos];
    if (locked || (step.bpm && !beat)) lit = [];
    else if (step.pc) lit = [...keys.keys()].filter(midi => step.pc.includes(midi % 12));
    else if (target && (!step.quiz || misses[pos] >= 2)) lit = target.midis;
  }

  const fingers = { ...FINGERS[lesson.hand], ...(target && target.fingers) };
  for (const [midi, key] of keys) {
    const on = lit.includes(midi);
    key.classList.toggle('target', on);
    key.firstChild.textContent = (on && fingers[midi]) || '';
  }
}

function renderHome() {
  const rows = [];
  let chapter = -1;
  LESSONS.forEach((item, i) => {
    if (i === 0 || item.chapter !== LESSONS[i - 1].chapter) {
      chapter++;
      const heading = document.createElement('li');
      heading.className = 'chapter';
      heading.textContent = item.chapter;
      rows.push(heading);
    }
    const row = document.createElement('li');
    row.dataset.chapter = chapter;
    const button = document.createElement('button');
    button.innerHTML = '<span class="num"></span><span class="what"><span class="title"></span><span class="blurb"></span></span><span class="state"></span>';
    button.querySelector('.num').textContent = i + 1;
    button.querySelector('.title').textContent = item.title;
    button.querySelector('.blurb').textContent = item.blurb;
    button.querySelector('.state').textContent = finishedIds.includes(item.id) ? 'Đã học' : '';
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

$('back').addEventListener('click', goHome);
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
$('skip').addEventListener('click', nextStep);
$('again').addEventListener('click', () => openLesson(LESSONS.indexOf(lesson)));
$('nextLesson').addEventListener('click', () => openLesson(LESSONS.indexOf(lesson) + 1));
for (const chip of document.querySelectorAll('.chip')) {
  chip.addEventListener('click', () => $('midiHelp').showModal());
}
$('retryMidi').addEventListener('click', () => {
  connectMidi();
  $('midiHelp').close();
});
$('closeHelp').addEventListener('click', () => $('midiHelp').close());
