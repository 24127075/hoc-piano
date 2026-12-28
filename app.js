const NAMES = ['Đô', 'Đô thăng', 'Rê', 'Rê thăng', 'Mi', 'Fa', 'Fa thăng', 'Sol', 'Sol thăng', 'La', 'La thăng', 'Si'];
const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const WHITE_STEP = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const FINGERS = {
  R: { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 },
  L: { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 },
};
const LOW = 48, HIGH = 72; // bàn phím trên màn hình: C3 đến C5
const PRAISE = ['Tốt lắm.', 'Chuẩn rồi.', 'Rất tốt.', 'Đúng rồi.'];

const $ = id => document.getElementById(id);
const noteName = midi => NAMES[midi % 12];
const isBlack = midi => [1, 3, 6, 8, 10].includes(midi % 12);
const whiteIndex = midi => Math.floor(midi / 12) * 7 + WHITE_STEP[midi % 12];

// 'E4:2' -> { midi: 64, beats: 2 }
function parseNotes(text) {
  return text.split(' ').map(token => {
    const [, letter, octave, beats] = token.match(/^([A-G])(\d)(?::([\d.]+))?$/);
    return { midi: SEMITONE[letter] + 12 * (+octave + 1), beats: +beats || 1 };
  });
}
for (const lesson of LESSONS) {
  for (const step of lesson.steps) if (step.notes) step.seq = parseNotes(step.notes);
}

// ---------- Giọng nói ----------
const synth = window.speechSynthesis;
let hasVoice = !!synth;

function checkVoices() {
  const voices = synth.getVoices();
  // Danh sách rỗng nghĩa là chưa tải xong, hoặc máy tự chọn giọng theo ngôn ngữ: cứ thử đọc.
  hasVoice = !voices.length || voices.some(v => v.lang.replace('_', '-').toLowerCase().startsWith('vi'));
  $('voiceNote').hidden = hasVoice;
}

// Đọc một câu. `then` chạy khi đọc xong (hoặc sau một khoảng chờ, vì có máy không báo đọc xong).
function speak(text, then) {
  let fired = false;
  const done = () => {
    if (fired) return;
    fired = true;
    if (then) then();
  };
  if (!hasVoice) {
    if (then) setTimeout(done, 1200);
    return;
  }
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'vi-VN';
  utterance.onend = utterance.onerror = done;
  synth.speak(utterance);
  if (then) setTimeout(done, 1500 + text.length * 80);
}

// ---------- Âm thanh (phím chạm và Nghe mẫu) ----------
let audio;
function tone(midi, seconds) {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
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

// ---------- Bàn phím trên màn hình ----------
const keys = new Map(); // midi -> phần tử phím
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
      handleNote(midi);
    });
    keys.set(midi, key);
    $('kb').append(key);
  }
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
          if ((status & 0xf0) === 0x90 && velocity > 0) handleNote(note);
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
let marks = null;    // misses của lượt trước, để đánh dấu chỗ từng vấp
let wrongTotal = 0;
let locked = false;  // vừa đánh xong bước, đang chờ sang bước mới
let run = 0;         // tăng mỗi lần đổi bước, để bỏ qua lời hẹn cũ
let praiseIdx = 0;
let demoTimers = [];

const currentStep = () => lesson.steps[stepIdx];

function openLesson(index) {
  lesson = LESSONS[index];
  stepIdx = 0;
  wrongTotal = 0;
  $('home').hidden = true;
  $('lesson').hidden = false;
  keepAwake();
  enterStep();
}

function goHome() {
  run++;
  lesson = null;
  stopDemo();
  if (synth) synth.cancel();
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
  setFeedback('');
  render();
  speak(currentStep().text);
}

function nextStep() {
  stepIdx++;
  if (stepIdx < lesson.steps.length) return enterStep();
  run++;
  locked = false;
  stopDemo();
  if (!finishedIds.includes(lesson.id)) finishedIds.push(lesson.id);
  try {
    localStorage.setItem('piano.done', JSON.stringify(finishedIds));
  } catch (e) { /* xem ghi chú ở trên */ }
  render();
  speak(`Hoàn thành bài học. ${lesson.end}`);
}

function handleNote(midi) {
  if (!lesson || locked || stepIdx >= lesson.steps.length) return flash(midi, 'press');
  const step = currentStep();
  const target = step.seq && step.seq[pos].midi;
  const ok = step.pc ? step.pc.includes(midi % 12) : midi === target;
  flash(midi, ok ? 'good' : 'bad');

  if (!ok) {
    misses[pos]++;
    wrongTotal++;
    let message;
    if (step.pc) message = step.hint;
    else if (step.quiz || step.seq.length === 1) message = explainMiss(midi, target);
    else message = `Chưa đúng, nốt ${noteName(target)}.`;
    setFeedback(message, 'bad');
    speak(message);
    render();
    return;
  }

  pos++;
  if (step.seq && pos < step.seq.length) {
    setFeedback('');
    render();
    return;
  }
  completeStep(step);
}

function completeStep(step) {
  const bad = misses.flatMap((count, i) => (count ? [i] : []));
  // Đánh hết một câu nhưng có vấp: chỉ ra chỗ sai rồi cho đánh lại cả câu.
  if (step.seq && step.seq.length > 1 && bad.length) {
    const places = bad.map(i => `nốt thứ ${i + 1} là ${noteName(step.seq[i].midi)}`).join(', ');
    const message = bad.length > 3
      ? 'Câu này còn vấp nhiều chỗ. Bạn đánh chậm lại rồi thử lại nhé.'
      : `Bạn đánh hết câu rồi, nhưng còn vấp ở ${places}. Mình đánh lại câu này nhé.`;
    marks = misses;
    misses = misses.map(() => 0);
    pos = 0;
    setFeedback(message, 'bad');
    speak(message);
    render();
    return;
  }
  locked = true;
  const message = marks ? 'Lần này chuẩn rồi.' : PRAISE[praiseIdx++ % PRAISE.length];
  setFeedback(message, 'good');
  render();
  const thisRun = run;
  speak(message, () => {
    if (thisRun === run) nextStep();
  });
}

function explainMiss(played, target) {
  const side = target > played ? 'phải' : 'trái';
  if (played % 12 === target % 12) {
    const octaves = Math.abs(target - played) / 12;
    return `Đúng là nốt ${noteName(target)}, nhưng ${target > played ? 'thấp' : 'cao'} hơn ${octaves} quãng tám. Hãy sang bên ${side}.`;
  }
  if (isBlack(played)) return `Bạn bấm một phím đen. Nốt ${noteName(target)} ở bên ${side}.`;
  const distance = Math.abs(whiteIndex(target) - whiteIndex(played));
  return distance === 1
    ? `Bạn bấm ${noteName(played)}. Nốt ${noteName(target)} là phím trắng ngay bên ${side}.`
    : `Bạn bấm ${noteName(played)}. Hãy đi sang ${side} ${distance} phím trắng để đến nốt ${noteName(target)}.`;
}

function playDemo() {
  stopDemo();
  const beat = 550; // mili giây mỗi phách
  let at = 0;
  for (const note of currentStep().seq) {
    const length = note.beats * beat;
    demoTimers.push(setTimeout(() => {
      tone(note.midi, length / 1000);
      flash(note.midi, 'press', length * 0.8);
    }, at));
    at += length;
  }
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

  let lit = [];
  if (finished) {
    $('endText').textContent = lesson.end;
    $('endStats').textContent = wrongTotal ? `Cả bài bạn bấm sai ${wrongTotal} lần.` : 'Cả bài bạn không bấm sai nốt nào.';
    $('nextLesson').hidden = LESSONS.indexOf(lesson) === LESSONS.length - 1;
  } else {
    $('handTag').textContent = lesson.hand === 'R' ? 'Tay phải' : lesson.hand === 'L' ? 'Tay trái' : '';
    $('say').textContent = step.text;
    $('demo').hidden = !step.seq || !!step.quiz;
    $('strip').replaceChildren(...(step.seq || []).map((note, i) => {
      const chip = document.createElement('li');
      chip.textContent = noteName(note.midi);
      chip.style.setProperty('--beats', note.beats);
      if (locked || i < pos) chip.classList.add('done');
      else if (i === pos) chip.classList.add('now');
      if (misses[i] || (marks && marks[i])) chip.classList.add('miss');
      return chip;
    }));
    // Câu dài có thể tràn khung: luôn giữ nốt đang chờ trong tầm nhìn, vì tay người học đang ở trên đàn.
    const now = $('strip').querySelector('.now');
    if (now) now.scrollIntoView({ block: 'nearest' });
    if (locked) lit = [];
    else if (step.pc) lit = [...keys.keys()].filter(midi => step.pc.includes(midi % 12));
    else if (!step.quiz || misses[pos] >= 2) lit = [step.seq[pos].midi];
  }

  const fingers = FINGERS[lesson.hand] || {};
  for (const [midi, key] of keys) {
    const on = lit.includes(midi);
    key.classList.toggle('target', on);
    key.firstChild.textContent = (on && fingers[midi]) || '';
  }
}

function renderHome() {
  $('lessonList').replaceChildren(...LESSONS.map((item, i) => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.innerHTML = '<span class="num"></span><span class="what"><span class="title"></span><span class="blurb"></span></span><span class="state"></span>';
    button.querySelector('.num').textContent = i + 1;
    button.querySelector('.title').textContent = item.title;
    button.querySelector('.blurb').textContent = item.blurb;
    button.querySelector('.state').textContent = finishedIds.includes(item.id) ? 'Đã học' : '';
    button.addEventListener('click', () => openLesson(i));
    row.append(button);
    return row;
  }));
}

// ---------- Khởi động ----------
buildKeyboard();
renderHome();
connectMidi();
if (synth) {
  checkVoices();
  if (synth.addEventListener) synth.addEventListener('voiceschanged', checkVoices);
} else {
  $('voiceNote').hidden = false;
}

$('back').addEventListener('click', goHome);
$('repeat').addEventListener('click', () => {
  if (!locked) speak(currentStep().text);
});
$('demo').addEventListener('click', playDemo);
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
