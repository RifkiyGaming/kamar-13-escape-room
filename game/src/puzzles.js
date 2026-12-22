// Kamar 13 puzzle chain: three locks, one room.
//   1. Drawer (desk)      -> brass key   -> wardrobe padlock
//   2. Torn calendar clue -> safe keypad -> screwdriver
//   3. Broken radio       -> screwdriver -> final door key -> escape

export const SAFE_CODE = '130778'; // 13 - 07 - 78, circled on the torn calendar

export const ITEMS = {
  senter:   { ico: '🔦', name: 'Senter' },
  kunciKuningan: { ico: '🗝️', name: 'Kunci Kuningan' },
  obeng:    { ico: '🪛', name: 'Obeng' },
  radio:    { ico: '📻', name: 'Radio Rusak' },
  kunciPintu: { ico: '🔑', name: 'Kunci Pintu' },
};

export function freshState() {
  return {
    started: false,
    escaped: false,
    seconds: 0,
    hintsUsed: 0,
    inventory: [],
    selected: null,
    drawerOpen: false,
    wardrobeOpen: false,
    safeOpen: false,
    radioTaken: false,
    radioOpened: false,
    locksOpen: 0,
    message: 'Kamu terbangun. Pintu terkunci dari luar…',
  };
}

export const HINTS = [
  (s) => !s.drawerOpen
    ? 'Laci meja tidak terkunci. Sesuatu berkilau di dalamnya.'
    : !s.wardrobeOpen
      ? 'Kunci kuningan dari laci — gembok lemari sepertinya pasangannya.'
      : null,
  (s) => !s.safeOpen
    ? 'Brankas minta 6 digit. Kalender robek di dinding melingkari sebuah tanggal…'
    : !s.inventory.includes('obeng') && !s.radioOpened
      ? 'Ambil obeng dari brankas yang sudah terbuka.'
      : null,
  (s) => !s.radioTaken && s.wardrobeOpen
    ? 'Di dalam lemari ada radio rusak. Ambil — yang rusak kadang menyimpan sesuatu.'
    : s.radioTaken && !s.radioOpened
      ? 'Buka penutup belakang radio dengan obeng.'
      : !s.escaped
        ? 'Kunci terakhir sudah di tanganmu. Pintu nomor 13 menunggumu.'
        : null,
];

export function nextHint(state) {
  for (const hint of HINTS) {
    const text = hint(state);
    if (text) return text;
  }
  return 'Periksa semua benda di kamar ini. Petunjuknya di depan mata.';
}
