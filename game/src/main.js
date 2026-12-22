// Kamar 13 — escape room controller: hotspots, inventory, keypad, timer.
import { sfx, toggleMute } from './audio.js';
import { ITEMS, SAFE_CODE, freshState, nextHint } from './puzzles.js';

const $ = (id) => document.getElementById(id);
const room = $('room');
let state = freshState();
let keypadEntry = '';
let timerId = null;

function say(text) {
  state.message = text;
  $('message').textContent = text;
}

function give(itemId, text) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  sfx.pickup();
  say(text);
  render();
}

function locksText() {
  return [0, 1, 2].map((i) => (i < state.locksOpen ? '🔓' : '🔒')).join(' ');
}

function render() {
  $('locks').textContent = locksText();
  document.querySelector('.wardrobe').classList.toggle('open', state.wardrobeOpen);
  $('drawer').classList.toggle('open', state.drawerOpen);
  document.querySelector('.safe').classList.toggle('open', state.safeOpen);
  $('doorEl').classList.toggle('open', state.escaped);
  $('radioIn').style.display = state.radioTaken ? 'none' : '';
  room.classList.toggle('lit', state.inventory.includes('senter'));

  const slots = $('inv-slots');
  slots.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const itemId = state.inventory[i];
    const btn = document.createElement('button');
    btn.className = 'inv-slot' + (itemId ? ' filled' : '')
      + (itemId && itemId === state.selected ? ' selected' : '');
    btn.dataset.item = itemId || '';
    btn.setAttribute('aria-label', itemId ? ITEMS[itemId].name : 'Slot kosong');
    if (itemId) {
      btn.innerHTML = `<span><span class="ico">${ITEMS[itemId].ico}</span>`
        + `<span class="nm">${ITEMS[itemId].name}</span></span>`;
    }
    btn.addEventListener('click', () => selectItem(itemId));
    slots.appendChild(btn);
  }
}

function selectItem(itemId) {
  if (!itemId) return;
  state.selected = state.selected === itemId ? null : itemId;
  sfx.click();
  if (state.selected) {
    const tips = {
      senter: 'Senter menyala. Kamar ini menyimpan banyak sudut gelap.',
      kunciKuningan: 'Kunci kuningan kecil. Klik gembok yang cocok.',
      obeng: 'Obeng pipih. Klik benda yang perlu dibuka sekrupnya.',
      radio: 'Radio rusak — penutup belakangnya disekrup rapat.',
      kunciPintu: 'Kunci pintu yang sebenarnya. Klik pintu nomor 13!',
    };
    say(tips[itemId] || ITEMS[itemId].name);
  }
  render();
}

function closeup(art, title, text) {
  $('closeup-art').textContent = art;
  $('closeup-title').textContent = title;
  $('closeup-text').textContent = text;
  $('closeup').classList.remove('hidden');
  sfx.click();
}

function openKeypad() {
  keypadEntry = '';
  drawKeypad();
  $('keypad').classList.remove('hidden');
  sfx.beep();
}

function drawKeypad(cls = '') {
  const shown = keypadEntry.padEnd(6, '_').split('').join(' ');
  const display = $('keypad-display');
  display.textContent = shown;
  display.className = cls;
}

function pressKey(digit) {
  if (digit === 'C') { keypadEntry = ''; sfx.click(); drawKeypad(); return; }
  if (digit === '⌫') { keypadEntry = keypadEntry.slice(0, -1); sfx.click(); drawKeypad(); return; }
  if (keypadEntry.length >= 6) return;
  keypadEntry += digit;
  sfx.beep();
  drawKeypad();
  if (keypadEntry.length === 6) {
    if (keypadEntry === SAFE_CODE) {
      drawKeypad('good');
      sfx.good();
      setTimeout(() => {
        $('keypad').classList.add('hidden');
        if (!state.safeOpen) {
          state.safeOpen = true;
          state.locksOpen += 1;
          give('obeng', 'Klik! Brankas terbuka — di dalamnya hanya sebuah obeng. 🔓 Kunci kedua terbuka!');
        }
        render();
      }, 650);
    } else {
      drawKeypad('bad');
      sfx.bad();
      say('Kode salah. Tanggal di kalender itu… baca lagi baik-baik.');
      setTimeout(() => { keypadEntry = ''; drawKeypad(); }, 700);
    }
  }
}

const actions = {
  window() {
    closeup('🌕', 'Jendela Berjeruji',
      'Bulan purnama dan jeruji besi yang kokoh. Tidak ada jalan keluar dari sini — '
      + 'tapi cahaya bulan menunjukkan debu yang sudah bertahun-tahun tidak dibersihkan.');
  },
  calendar() {
    closeup('📅', 'Kalender Robek — JULI 1978',
      'Satu tanggal dilingkari tinta merah, besar-besar: 13. Di bawahnya tertulis tangan: '
      + '“13 — 07 — 78. Hari terakhirku di kamar ini.” Sisanya robek.');
  },
  portrait() {
    sfx.creak();
    closeup('🖼️', 'Lukisan Nyonya Rumah',
      'Matanya seperti mengikutimu. Di bingkai bawah terukir: “Yang hilang selalu '
      + 'disembunyikan di benda yang sudah rusak.”');
  },
  bed() {
    if (!state.inventory.includes('senter')) {
      give('senter', 'Di bawah bantal: senter tua, masih menyala! 🔦 Sekarang kamar terlihat jelas.');
    } else {
      say('Ranjang besi dingin. Kamu sudah mengambil senter dari bawah bantal.');
      sfx.click();
    }
  },
  desk() {
    if (!state.drawerOpen) {
      state.drawerOpen = true;
      sfx.drawer();
      give('kunciKuningan', 'Laci terbuka… di dalamnya kunci kuningan kecil! 🗝️ Untuk gembok apa, ya?');
    } else {
      say('Laci kosong sekarang, hanya bau kayu tua dan kertas lapuk.');
      sfx.click();
    }
    render();
  },
  wardrobe() {
    if (!state.wardrobeOpen) {
      if (state.selected === 'kunciKuningan') {
        state.wardrobeOpen = true;
        state.locksOpen += 1;
        state.selected = null;
        sfx.unlock();
        setTimeout(() => sfx.creak(), 250);
        say('Kunci kuningan berputar… gembok lemari lepas! 🔓 Kunci pertama terbuka. Di dalam: radio rusak.');
      } else {
        sfx.locked();
        say('Lemari terkunci gembok kuningan. Butuh kunci yang cocok — pilih dulu dari TAS.');
      }
    } else if (!state.radioTaken) {
      state.radioTaken = true;
      give('radio', 'Kamu mengambil radio rusak dari lemari. Berat… ada sesuatu di dalamnya? 📻');
    } else {
      say('Lemari kosong, hanya baju-baju lapuk berbau kapur barus.');
      sfx.click();
    }
    render();
  },
  safe() {
    if (state.safeOpen) {
      say('Brankas sudah terbuka dan kosong. Obengnya sudah kamu ambil.');
      sfx.click();
    } else {
      openKeypad();
    }
  },
  door() {
    if (state.selected === 'kunciPintu') {
      escape();
    } else if (state.inventory.includes('kunciPintu')) {
      say('Kunci pintu ada di TAS-mu. Pilih dulu, lalu klik pintunya!');
      sfx.locked();
    } else {
      sfx.locked();
      say('Pintu nomor 13 terkunci rapat. Tiga kunci, kata lukisan itu. Cari jalan lain.');
    }
  },
};

function tryRadio() {
  if (state.radioOpened) return;
  state.radioOpened = true;
  state.selected = null;
  sfx.screw();
  setTimeout(() => sfx.radio(), 300);
  give('kunciPintu', 'Penutup radio terbuka — di antara kabel-kabelnya tersembunyi KUNCI PINTU! 🔑');
}

function escape() {
  state.escaped = true;
  state.locksOpen = 3;
  state.selected = null;
  stopTimer();
  sfx.unlock();
  setTimeout(() => { sfx.door(); sfx.win(); }, 350);
  render();
  const mm = String(Math.floor(state.seconds / 60)).padStart(2, '0');
  const ss = String(state.seconds % 60).padStart(2, '0');
  const rank = state.hintsUsed === 0 ? '🏆 Tanpa petunjuk — detektif sejati!'
    : state.hintsUsed <= 2 ? '⭐ Hampir tanpa bantuan. Hebat!'
    : '🌅 Yang penting: kamu melihat pagi lagi.';
  $('win-stats').innerHTML =
    `Udara pagi menyambutmu di ujung gang.<br>Waktu kabur: <b>${mm}:${ss}</b> · `
    + `Petunjuk dipakai: <b>${state.hintsUsed}</b><br>${rank}`;
  setTimeout(() => $('win-screen').classList.remove('hidden'), 1100);
}

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    state.seconds += 1;
    const mm = String(Math.floor(state.seconds / 60)).padStart(2, '0');
    const ss = String(state.seconds % 60).padStart(2, '0');
    $('timer').textContent = `${mm}:${ss}`;
  }, 1000);
}
function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

function start() {
  state = freshState();
  state.started = true;
  $('title-screen').classList.add('hidden');
  $('win-screen').classList.add('hidden');
  $('timer').textContent = '00:00';
  say('Kamu terbangun di Kamar 13. Periksa ranjang, meja, lemari… semua benda bisa diklik.');
  sfx.thunder();
  startTimer();
  render();
}

function hint() {
  if (!state.started || state.escaped) return;
  state.hintsUsed += 1;
  sfx.click();
  say('💡 ' + nextHint(state));
}

// --- wiring ---
document.querySelectorAll('.hotspot').forEach((el) => {
  el.addEventListener('click', () => {
    if (!state.started || state.escaped) return;
    const act = el.dataset.act;
    // Obeng + radio: clicking the wardrobe/radio area with obeng selected
    // is handled by selecting radio in the bag; here, direct targets:
    if (act === 'wardrobe' && state.selected === 'obeng' && state.radioTaken && !state.radioOpened) {
      tryRadio(); return;
    }
    actions[act]();
  });
});

// Selecting the radio while the obeng is chosen opens it (and vice versa).
const origSelect = selectItem;
selectItem = function (itemId) {
  if ((itemId === 'radio' && state.selected === 'obeng')
      || (itemId === 'obeng' && state.selected === 'radio')) {
    if (!state.radioOpened) { tryRadio(); return; }
  }
  origSelect(itemId);
};

const grid = document.querySelector('.keypad-grid');
['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].forEach((d) => {
  const b = document.createElement('button');
  b.textContent = d;
  b.dataset.key = d;
  b.addEventListener('click', () => pressKey(d));
  grid.appendChild(b);
});

document.querySelectorAll('[data-close]').forEach((b) => {
  b.addEventListener('click', () => $(b.dataset.close).classList.add('hidden'));
});
$('btn-start').addEventListener('click', start);
$('btn-again').addEventListener('click', start);
$('btn-hint').addEventListener('click', hint);
$('btn-restart').addEventListener('click', () => { if (state.started) start(); });
$('btn-mute').addEventListener('click', (e) => {
  e.currentTarget.textContent = toggleMute() ? '🔇' : '🔊';
});

room.addEventListener('pointermove', (e) => {
  const r = room.getBoundingClientRect();
  room.style.setProperty('--fx', `${((e.clientX - r.left) / r.width) * 100}%`);
  room.style.setProperty('--fy', `${((e.clientY - r.top) / r.height) * 100}%`);
});

document.addEventListener('keydown', (e) => {
  const keypadOpen = !$('keypad').classList.contains('hidden');
  if (keypadOpen && /^[0-9]$/.test(e.key)) { pressKey(e.key); return; }
  if (e.key === 'Escape') {
    $('keypad').classList.add('hidden');
    $('closeup').classList.add('hidden');
    return;
  }
  if (!state.started) { if (e.key === 'Enter' || e.key === ' ') start(); return; }
  if (/^[1-5]$/.test(e.key)) selectItem(state.inventory[Number(e.key) - 1]);
  else if (e.key === 'h' || e.key === 'H') hint();
  else if (e.key === 'm' || e.key === 'M') $('btn-mute').click();
  else if (e.key === 'r' || e.key === 'R') start();
});

// --- screenshot states (?shot=title|room|keypad|win) ---
function applyShot(name) {
  if (name === 'title') { render(); return; }
  start();
  stopTimer();
  state.seconds = 147;
  $('timer').textContent = '02:27';
  // mid-game: flashlight + brass key found, drawer open
  state.inventory = ['senter', 'kunciKuningan'];
  state.drawerOpen = true;
  if (name === 'room') {
    say('Laci terbuka… di dalamnya kunci kuningan kecil! 🗝️ Untuk gembok apa, ya?');
    render();
  } else if (name === 'keypad') {
    state.wardrobeOpen = true;
    state.radioTaken = true;
    state.locksOpen = 1;
    state.inventory = ['senter', 'kunciKuningan', 'radio'];
    say('Brankas minta 6 digit. Kalender robek itu melingkari 13 — 07 — 78…');
    render();
    openKeypad();
    keypadEntry = '1307';
    drawKeypad();
  } else if (name === 'win') {
    state.wardrobeOpen = true;
    state.safeOpen = true;
    state.radioTaken = true;
    state.radioOpened = true;
    state.drawerOpen = true;
    state.locksOpen = 2;
    state.inventory = ['senter', 'kunciKuningan', 'obeng', 'radio', 'kunciPintu'];
    state.selected = 'kunciPintu';
    state.hintsUsed = 1;
    render();
    escape();
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot); else render();

// Exposed for automated play-testing.
window.__kamar13 = { get state() { return state; }, start, actions, pressKey, selectItem };
