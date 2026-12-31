// SIX DROWNED BELLS - music (lead engineer). Original chiptune loops for the tracker in src/engine/audio.js.
// Format: { bpm, div (steps per beat, default 4), vol:{lead,harm,bass,drum}, patterns:{ name:{lead,harm,bass,drum} }, order:[names] }
// Each channel is a string of steps: a note ("C4", "F#3", "Bb2"), "-" = hold the previous note, "." = rest.
// Drum steps: k kick, s snare, h closed hat, o open hat, t tom. A channel shorter than the pattern repeats inside it.
// Every loop is 60 seconds or longer (checked by tools/smoke.mjs). Channels: lead = 25% pulse, harm = square, bass = triangle.

const title = {
  bpm: 84, div: 2, vol: { lead: 0.13, harm: 0.05, bass: 0.3, drum: 0.5 },
  patterns: {
    A: { lead: 'D5 - A4 - F5 - D5 - C5 - A4 - E5 - - -', harm: 'F4 A4 D4 A4 F4 Bb4 D4 Bb4 F4 A4 C4 A4 E4 G4 C4 G4', bass: 'D3 - - - Bb2 - - - F2 - - - C3 - - -', drum: '. . . . h . . .' },
    B: { lead: 'F5 - E5 D5 D5 - Bb4 - A4 - C5 - C#5 - E5 -', harm: 'F4 A4 D4 A4 F4 Bb4 D4 Bb4 F4 A4 C4 A4 E4 A4 C#4 A4', bass: 'D3 - - - Bb2 - - - F2 - - - A2 - - -', drum: '. . . . h . . .' },
    C: { lead: 'D5 - F5 - E5 - G5 - A5 - - G5 F5 E5 D5 -', harm: 'F4 Bb4 D4 Bb4 E4 G4 C4 G4 F4 A4 D4 A4 F4 A4 D4 A4', bass: 'Bb2 - - - C3 - - - D3 - - - D3 - A2 -', drum: 'k . . . h . . . k . . . h . h .' },
    D: { lead: '. . . . . . . . . . . . A4 - D5 -', harm: 'F4 A4 D4 A4 F4 Bb4 D4 Bb4 F4 A4 C4 A4 E4 G4 C4 G4', bass: 'D3 - - - Bb2 - - - F2 - - - C3 - - -', drum: '.' },
  },
  order: ['D', 'A', 'B', 'A', 'B', 'C', 'C', 'A', 'B', 'C', 'C', 'D'],
};

const town = {
  bpm: 108, div: 2, vol: { lead: 0.13, harm: 0.055, bass: 0.32, drum: 0.55 },
  patterns: {
    A: { lead: 'D5 - B4 D5 G5 - E5 - E5 C5 E5 G5 F#5 - D5 -', harm: 'B3 D4 B3 D4 B3 E4 B3 E4 C4 E4 C4 E4 A3 D4 A3 D4', bass: 'G2 - D3 - E2 - B2 - C3 - G2 - D3 - A2 -', drum: 'k . h . s . h . k . h . s . h h' },
    B: { lead: 'B4 - D5 B4 G4 - B4 - C5 E5 D5 F#5 G5 - - -', harm: 'B3 D4 B3 D4 B3 E4 B3 E4 C4 E4 A3 D4 B3 D4 B3 D4', bass: 'G2 - D3 - E2 - B2 - C3 - D3 - G2 - D3 -', drum: 'k . h . s . h . k . h . s . h h' },
    C: { lead: 'E5 - C5 E5 F#5 - D5 - D5 F#5 B5 - G5 - E5 -', harm: 'A3 C4 A3 C4 A3 D4 A3 D4 B3 D4 B3 D4 B3 E4 B3 E4', bass: 'A2 - E3 - D3 - A2 - B2 - F#2 - E2 - B2 -', drum: 'k . h . s . h . k k h . s . h .' },
    D: { lead: 'E5 G5 E5 C5 D5 F#5 A5 - G5 - D5 B4 G4 - - -', harm: 'C4 E4 C4 E4 A3 D4 A3 D4 B3 D4 B3 D4 B3 D4 B3 D4', bass: 'C3 - G2 - D3 - A2 - G2 - D3 - G2 - - -', drum: 'k . h . s . h . k . h . s . s s' },
    E: { lead: '. . . . . . . . . . . . . . D5 -', harm: 'B3 D4 B3 D4 B3 E4 B3 E4 C4 E4 C4 E4 A3 D4 A3 D4', bass: 'G2 - D3 - E2 - B2 - C3 - G2 - D3 - A2 -', drum: 'k . h . . . h . k . h . . . h .' },
  },
  order: ['A', 'B', 'A', 'B', 'C', 'D', 'A', 'B', 'C', 'D', 'E', 'A', 'B', 'C', 'D', 'B'],
};

const hollow1 = {
  bpm: 96, div: 2, vol: { lead: 0.12, harm: 0.05, bass: 0.32, drum: 0.5 },
  patterns: {
    A: { lead: 'E5 - - B4 G5 - E5 - A5 - - E5 F#5 - D#5 -', harm: 'E4 G4 B4 G4 E4 G4 C5 G4 E4 A4 C5 A4 D#4 F#4 B4 F#4', bass: 'E2 - - E2 C2 - - C2 A2 - - A2 B2 - - B2', drum: 'k . h . s . h . k k h . s . h .' },
    B: { lead: 'B5 - A5 G5 F#5 - A5 - G5 - E5 C5 B4 - D#5 F#5', harm: 'E4 G4 B4 G4 D4 F#4 A4 F#4 E4 G4 C5 G4 D#4 F#4 B4 F#4', bass: 'E2 - - E2 D2 - - D2 C2 - - C2 B2 - - B2', drum: 'k . h . s . h . k k h . s . h .' },
    C: { lead: 'C5 - E5 A5 G5 - - E5 E5 G5 C6 B5 A5 - F#5 -', harm: 'E4 A4 C5 A4 E4 G4 B4 G4 E4 G4 C5 G4 D4 F#4 A4 F#4', bass: 'A2 - - A2 E2 - - E2 C2 - - C2 D2 - - D2', drum: 'k . h h s . h . k k h . s . h h' },
    D: { lead: '. . . . . . . . E5 - - - B4 - - -', harm: 'E4 G4 B4 G4 E4 G4 C5 G4 E4 A4 C5 A4 D#4 F#4 B4 F#4', bass: 'E2 - - - C2 - - - A2 - - - B2 - - -', drum: '. . h . . . h .' },
  },
  order: ['D', 'A', 'B', 'A', 'B', 'C', 'C', 'D', 'A', 'B', 'C', 'C', 'B'],
};

const boss = {
  bpm: 140, div: 4, vol: { lead: 0.13, harm: 0.05, bass: 0.34, drum: 0.6 },
  patterns: {
    A: { lead: 'A4 . C5 . E5 . A5 - G5 . E5 . C5 . E5 - A4 . C5 . E5 . A5 - B5 . A5 . G5 . E5 -', harm: 'E4 . . E4 . . E4 . . E4 . . D4 . D4 .', bass: 'A2 . A2 A2 . A2 . A2 A2 . A2 . G2 . G2 .', drum: 'k . h . s . h k . k h . s . h h' },
    B: { lead: 'C5 . F5 . A5 - G5 F5 D5 . G5 . B5 - A5 G5 C5 . F5 . A5 - C6 - B5 . G5 . D5 . B4 -', harm: 'A4 . . A4 . . A4 . B4 . . B4 . . B4 .', bass: 'F2 . F2 F2 . F2 . F2 G2 . G2 G2 . G2 . G2', drum: 'k . h . s . h k . k h . s . h h' },
    C: { lead: 'E5 - - C5 A4 - C5 - E5 - - B4 G4 - B4 - F5 - - C5 A4 - C5 F5 E5 - G#5 - B5 - - -', harm: 'C5 . E5 . C5 . E5 . B4 . E5 . B4 . E5 . C5 . F5 . C5 . F5 . B4 . E5 . G#4 . B4 .', bass: 'A2 . A2 . A2 . A2 A2 E2 . E2 . E2 . E2 E2 F2 . F2 . F2 . F2 F2 E2 . E2 . E2 . G#2 .', drum: 'k . h . s . h k . k h . s . h h' },
    D: { lead: '. . . . . . . . . . . . . . . . A5 G5 E5 C5 A5 G5 E5 C5 B5 G#5 E5 B4 B5 G#5 E5 B4', harm: '.', bass: 'A2 - - - . . . . A2 - - - . . . . E2 . E2 . E2 . E2 . E2 E2 E2 E2 E2 E2 E2 E2', drum: 'k . . . s . . . k . . . s . . . k . k . s . k . s s s s t t t t' },
  },
  order: ['A', 'A', 'B', 'B', 'A', 'A', 'C', 'C', 'B', 'B', 'C', 'D', 'A', 'A', 'B', 'B', 'C', 'C', 'B', 'D'],
};

const victory = {
  bpm: 120, div: 2, vol: { lead: 0.13, harm: 0.055, bass: 0.32, drum: 0.55 },
  patterns: {
    F: { lead: 'C5 C5 C5 E5 G5 - E5 G5 C6 - - - - - . .', harm: 'E4 E4 E4 G4 C5 - G4 C5 E5 - - - - - . .', bass: 'C3 - - - C3 - G2 - C3 - - - - - . .', drum: 's s s . k . s . k . . . s s s s' },
    A: { lead: 'E5 - G5 - C5 - E5 - F5 A5 G5 F5 D5 - G5 -', harm: 'G4 C5 G4 C5 A4 C5 A4 C5 A4 C5 A4 C5 G4 B4 G4 B4', bass: 'C3 - G2 - A2 - E2 - F2 - C3 - G2 - D3 -', drum: 'k . h . s . h . k . h . s . h .' },
    B: { lead: 'A5 - F5 - G5 - B5 - G5 E5 B4 E5 C5 - - -', harm: 'A4 C5 A4 C5 G4 B4 G4 B4 G4 B4 G4 B4 A4 C5 A4 C5', bass: 'F2 - C3 - G2 - D3 - E2 - B2 - A2 - E2 -', drum: 'k . h . s . h . k . h . s . h .' },
    C: { lead: 'F5 - A5 - G5 F5 D5 B4 C5 - E5 G5 C6 - - -', harm: 'A4 D5 A4 D5 G4 B4 G4 B4 G4 C5 G4 C5 G4 C5 E5 C5', bass: 'D3 - A2 - G2 - D3 - C3 - G2 - C3 - - -', drum: 'k . h . s . h . k . h . s . s s' },
  },
  order: ['F', 'A', 'B', 'A', 'C', 'A', 'B', 'A', 'C', 'F', 'A', 'B', 'A', 'C', 'B', 'C'],
};

// ---- Chapters 2-6, final boss and ending (composer). Written bar by bar: bars() only joins the bar strings with spaces.
const bars = (...b) => b.join(' ');

// Chapter 2, Glasshouse Reef: F lydian shuffle, 12 triplet steps to a bar. Off-beat plucks, hopping bass.
const H2_DRUM = 'k . h h . h s . h h . k';
const hollow2 = {
  bpm: 96, div: 3, vol: { lead: 0.12, harm: 0.055, bass: 0.31, drum: 0.5 },
  patterns: {
    I:  { lead: '.', harm: bars('. . A3 . . C4 . . A3 . . C4', '. . B3 . . D4 . . B3 . . D4'), bass: bars('F2 - . F2 . C3 F2 - . C3 . A2', 'G2 - . G2 . D3 G2 - . D3 . B2'), drum: 'k . h . . h t . h . . h' },
    A1: { lead: bars('C5 - A4 C5 - E5 D5 - C5 A4 - -', 'B4 - G4 B4 - D5 E5 - D5 B4 - .'), harm: bars('. . A3 . . C4 . . A3 . . C4', '. . B3 . . D4 . . B3 . . D4'), bass: bars('F2 - . F2 . C3 F2 - . C3 . A2', 'G2 - . G2 . D3 G2 - . D3 . B2'), drum: H2_DRUM },
    A2: { lead: bars('C5 - A4 E5 - C5 G5 - E5 C5 - -', 'D5 - E5 D5 - C5 G4 - - . . G4'), harm: bars('. . C4 . . E4 . . C4 . . E4', '. . C4 . . E4 . . C4 . . E4'), bass: bars('A2 - . A2 . E3 A2 - . E3 . A2', 'C3 - . C3 . G2 C3 - . G2 . E2'), drum: H2_DRUM },
    A3: { lead: bars('C5 - A4 E5 - C5 G5 - E5 A5 - -', 'G5 - E5 D5 - E5 C5 - - - . .'), harm: bars('. . C4 . . E4 . . C4 . . E4', '. . C4 . . E4 . . C4 . . E4'), bass: bars('A2 - . A2 . E3 A2 - . E3 . A2', 'C3 - . C3 . G2 C3 - . G2 . E2'), drum: bars(H2_DRUM, 'k . h h . h s . h s t t') },
    B1: { lead: bars('A4 - D5 F5 - - E5 - D5 F5 - A5', 'G5 - D5 B4 - D5 G5 - - . . .'), harm: bars('F4 . D4 . . F4 . . D4 . . F4', 'F4 . D4 . . F4 . . D4 . . F4'), bass: bars('D3 - . D3 . A2 D3 - . A2 . F2', 'G2 - . G2 . D3 G2 - . D3 . B2'), drum: H2_DRUM },
    B2: { lead: bars('E5 - G5 E5 - C5 D5 - E5 C5 - G4', 'A4 - C5 A4 - F4 A4 - - - . .'), harm: bars('E4 . C4 . . E4 . . C4 . . E4', 'C4 . A3 . . C4 . . A3 . . C4'), bass: bars('C3 - . C3 . G2 C3 - . G2 . E2', 'F2 - . F2 . C3 F2 - . C3 . A2'), drum: H2_DRUM },
    C1: { lead: bars('D5 - - - - F5 D5 - - Bb4 - -', 'C5 - - - - A4 F4 - - - . .'), harm: bars('D4 - - F4 - - D4 - - F4 - -', 'C4 - - A3 - - C4 - - A3 - -'), bass: bars('Bb2 - - - - - F2 - - - - -', 'F2 - - - - - C3 - - - - -'), drum: 'k . . h . . h . . h . h' },
    C2: { lead: bars('Bb4 - D5 G5 - - F5 - D5 Bb4 - D5', 'C5 - E5 G5 - - Bb5 - G5 E5 - C5'), harm: bars('D4 - - G4 - - D4 - - G4 - -', 'E4 - - G4 - - E4 - - Bb3 - -'), bass: bars('G2 - - - - - D3 - - - - -', 'C3 - - - - - G2 - - C3 - -'), drum: 'k . h h . h t . h h . h' },
  },
  order: ['I', 'A1', 'A2', 'A1', 'A3', 'B1', 'B2', 'B1', 'B2', 'C1', 'C2', 'C1', 'C2', 'A1', 'A3', 'B1', 'B2'],
};

// Chapter 3, Ledger Stacks: C minor with sly chromatic steps over a clock tick (hats) and short dry notes.
const H3_TICK = 'k . h . h . h . k . h . s . h h';
const hollow3 = {
  bpm: 116, div: 2, vol: { lead: 0.125, harm: 0.055, bass: 0.33, drum: 0.55 },
  patterns: {
    D: { lead: bars('. . . . . . . .', '. . . . . . . .', '. . . . . . . .', 'G5 . F#5 . F5 . B4 .'), harm: bars('Eb4 . G4 . Eb4 . G4 .', 'Eb4 . F#4 . Eb4 . F#4 .', 'Eb4 . Ab4 . Eb4 . Ab4 .', 'D4 . G4 . D4 . G4 .'), bass: bars('C3 . . G2 . . C3 .', 'C3 . . A2 . . C3 .', 'Ab2 . . Ab2 . . Eb3 .', 'G2 . . G2 . A2 B2 .'), drum: 'h . h . h . h h' },
    A: { lead: bars('C5 . Eb5 . G5 F#5 G5 .', 'C6 - Bb5 G5 . Eb5 . .', 'Ab5 . Eb5 . C5 D5 Eb5 .', 'D5 - F5 - B4 - . .'), harm: bars('Eb4 . G4 . Eb4 . G4 .', 'Eb4 . G4 . Eb4 . G4 .', 'Eb4 . Ab4 . Eb4 . Ab4 .', 'D4 . G4 . F4 . G4 .'), bass: bars('C3 . . G2 . . C3 .', 'C3 . . G2 . Bb2 C3 .', 'Ab2 . . Ab2 . . Eb3 .', 'G2 . . G2 . A2 B2 .'), drum: H3_TICK },
    B: { lead: bars('F5 - - Ab5 - G5 F5 .', 'Eb5 - - G5 - F5 Eb5 .', 'Db5 . F5 . Ab5 - F5 .', 'G5 F5 D5 B4 G4 - . .'), harm: bars('C4 . F4 . C4 . F4 .', 'C4 . Eb4 . C4 . Eb4 .', 'Db4 . F4 . Db4 . F4 .', 'D4 . F4 . D4 . F4 .'), bass: bars('F2 . . C3 . . F2 .', 'C3 . . G2 . . C3 .', 'Db3 . . Ab2 . . Db3 .', 'G2 . . D3 . D3 B2 .'), drum: H3_TICK },
    C: { lead: bars('C5 - - - Eb5 - - -', 'D5 - - - F5 - - -', 'G5 - - - Bb5 - Ab5 G5', 'F5 - - - D5 - B4 -'), harm: bars('C4 Eb4 Ab4 Eb4 C4 Eb4 Ab4 Eb4', 'D4 F4 Bb4 F4 D4 F4 Bb4 F4', 'Eb4 G4 Bb4 G4 Eb4 G4 Bb4 G4', 'D4 F4 G4 F4 D4 F4 G4 F4'), bass: bars('Ab2 - - - Eb3 - - -', 'Bb2 - - - F2 - - -', 'Eb3 - - - Bb2 - - -', 'G2 - - - D3 - G2 -'), drum: 'k . h . h . h . t . h . h . h .' },
  },
  order: ['D', 'A', 'A', 'B', 'A', 'C', 'B', 'D', 'A', 'B', 'C', 'A'],
};

// Chapter 4, Cinder Vaults: D minor, low lead, hammer on beat 1 and anvil (tom) answers.
const H4_BASS = r => `${r} ${r} . ${r} ${r} . ${r} .`;
const H4_DRUM = 'k . . k s . t . k . k . s . t t';
const hollow4 = {
  bpm: 100, div: 2, vol: { lead: 0.12, harm: 0.05, bass: 0.32, drum: 0.6 },
  patterns: {
    D: { lead: '.', harm: bars('A3 . D4 A3 . D4 A3 .', 'A3 . D4 A3 . D4 A3 .', 'Bb3 . D4 Bb3 . D4 Bb3 .', 'A3 . C#4 A3 . C#4 A3 .'), bass: bars(H4_BASS('D2'), H4_BASS('D2'), H4_BASS('Bb2'), H4_BASS('A2')), drum: 'k . . . s . . . k . k . s . t t' },
    A: { lead: bars('D4 - - - A4 - - -', 'G4 - F4 - E4 - F4 -', 'D4 - - - Bb4 - - -', 'A4 - - - C#5 - - -'), harm: bars('A3 . D4 A3 . D4 A3 .', 'A3 . D4 A3 . D4 A3 .', 'Bb3 . D4 Bb3 . D4 Bb3 .', 'A3 . C#4 A3 . C#4 A3 .'), bass: bars(H4_BASS('D2'), H4_BASS('D2'), H4_BASS('Bb2'), H4_BASS('A2')), drum: H4_DRUM },
    B: { lead: bars('F4 - A4 - C5 - - A4', 'G4 - - E4 C4 - - -', 'Bb4 - - A4 G4 - Bb4 -', 'A4 - E4 - C#4 - - .'), harm: bars('A3 . C4 A3 . C4 A3 .', 'G3 . C4 G3 . C4 G3 .', 'Bb3 . D4 Bb3 . D4 Bb3 .', 'A3 . C#4 A3 . C#4 A3 .'), bass: bars(H4_BASS('F2'), H4_BASS('C3'), H4_BASS('G2'), H4_BASS('A2')), drum: H4_DRUM },
    C: { lead: bars('D5 - - - F5 - E5 D5', 'E5 - - - G5 - - -', 'F5 - E5 D5 A4 - - -', 'D5 - - - - - - .'), harm: bars('D4 - F4 - Bb4 - F4 -', 'E4 - G4 - C5 - G4 -', 'D4 - F4 - A4 - F4 -', 'D4 - F4 - A4 - F4 -'), bass: bars('Bb2 - - Bb2 - - Bb2 -', 'C3 - - C3 - - C3 -', 'D3 - - D3 - - D3 -', 'D3 - - D3 - - C3 -'), drum: 'k . h . s . h . k . h k s . h .' },
    E: { lead: bars('Bb4 - D5 - F5 - - -', 'G5 - F5 D5 Bb4 - - -', 'A4 - C#5 - E5 - - -', 'G5 - E5 - C#5 - - .'), harm: bars('D4 - F4 - Bb4 - F4 -', 'D4 - G4 - Bb4 - G4 -', 'C#4 - E4 - A4 - E4 -', 'C#4 - E4 - G4 - E4 -'), bass: bars('Bb2 - - Bb2 - - Bb2 -', 'G2 - - G2 - - G2 -', 'A2 - - A2 - - A2 -', H4_BASS('A2')), drum: bars('k . h . s . h .', 'k . h k s . h .', 'k . h . s . h .', 'k . k . s s t t') },
  },
  order: ['D', 'A', 'B', 'A', 'B', 'C', 'E', 'D', 'A', 'B', 'C', 'E'],
};

// Chapter 5, Becalmed Fleet: B minor, very slow, soft triangle voices with long gaps; a far-off tom like a hull knock.
const hollow5 = {
  bpm: 66, div: 2, wave: { lead: 'triangle', harm: 'triangle' }, vol: { lead: 0.215, harm: 0.115, bass: 0.27, drum: 0.42 },
  patterns: {
    D: { lead: bars('F#5 - - - . . . .', '. . . . . . . .', 'E5 - - - . . . .', '. . . . . . C#5 -'), harm: bars('B3 - - - F#4 - - -', 'G3 - - - D4 - - -', 'A3 - - - F#4 - - -', 'A3 - - - E4 - - -'), bass: bars('B2 - - - - - - -', 'G2 - - - - - - -', 'D3 - - - - - - -', 'A2 - - - - - - -'), drum: 'o . . . . . . . . . . t . . . .' },
    A: { lead: bars('F#5 - - - - - D5 -', 'B4 - - - - - . .', 'A4 - - D5 - - E5 -', 'C#5 - - - - - . .'), harm: bars('B3 - - - F#4 - - -', 'G3 - - - D4 - - -', 'A3 - - - F#4 - - -', 'A3 - - - E4 - - -'), bass: bars('B2 - - - - - - -', 'G2 - - - - - - -', 'D3 - - - - - - -', 'A2 - - - - - - -'), drum: 'o . . . h . . . o . . . . . t .' },
    B: { lead: bars('G5 - - F#5 - - E5 -', 'D5 - - - B4 - - -', 'B4 - - D5 - - G5 -', 'F#5 - - - - - . .'), harm: bars('G3 - - - B3 - - -', 'F#3 - - - B3 - - -', 'G3 - - - D4 - - -', 'A#3 - - - C#4 - - -'), bass: bars('E3 - - - - - - -', 'B2 - - - - - - -', 'G2 - - - - - - -', 'F#2 - - - - - - -'), drum: 'o . . . h . . . o . . . h . . t' },
    C: { lead: bars('D5 - E5 - F#5 - - -', 'E5 - - - A5 - - -', 'A5 - - F#5 C#5 - - -', 'D5 - - - B4 - - -'), harm: bars('B3 - D4 - G4 - D4 -', 'C#4 - E4 - A4 - E4 -', 'A3 - C#4 - F#4 - C#4 -', 'B3 - D4 - F#4 - D4 -'), bass: bars('G2 - - - D3 - - -', 'A2 - - - E3 - - -', 'F#2 - - - C#3 - - -', 'B2 - - - F#2 - - -'), drum: 'k . . . h . . . o . . . h . . .' },
  },
  order: ['D', 'A', 'B', 'A', 'C', 'B', 'D', 'C'],
};

// Chapter 6, the Undertide: C minor heartbeat that opens into E flat and closes on a bright C major.
const hollow6 = {
  bpm: 72, div: 2, vol: { lead: 0.12, harm: 0.055, bass: 0.31, drum: 0.5 },
  patterns: {
    D: { lead: '.', harm: bars('C4 - - - Eb4 - - -', 'C4 - - - Eb4 - - -', 'C4 - - - F4 - - -', 'B3 - - - D4 - - -'), bass: bars('C3 - - - G2 - - -', 'Ab2 - - - Eb2 - - -', 'F2 - - - C3 - - -', 'G2 - - - - - - -'), drum: 'k . k . . . . .' },
    A: { lead: bars('G4 - - - C5 - - -', 'Eb5 - - D5 C5 - - -', 'Ab4 - - C5 - - Bb4 -', 'G4 - - - - - - .'), harm: bars('C4 - - - Eb4 - - -', 'C4 - - - Eb4 - - -', 'C4 - - - F4 - - -', 'B3 - - - D4 - - -'), bass: bars('C3 - - - G2 - - -', 'Ab2 - - - Eb2 - - -', 'F2 - - - C3 - - -', 'G2 - - - - - - -'), drum: 'k . k . . . h .' },
    B: { lead: bars('C5 - - - Eb5 - - -', 'G5 - - F5 Eb5 - - -', 'D5 - - Eb5 F5 - - -', 'Eb5 - - D5 C5 - - -'), harm: bars('C4 - Eb4 - Ab4 - Eb4 -', 'Bb3 - Eb4 - G4 - Eb4 -', 'Bb3 - D4 - F4 - D4 -', 'C4 - Eb4 - G4 - Eb4 -'), bass: bars('Ab2 - - - Eb3 - - -', 'Eb3 - - - Bb2 - - -', 'Bb2 - - - F2 - - -', 'C3 - - - G2 - - -'), drum: 'k . k . t . h .' },
    C: { lead: bars('G5 - - - Bb5 - Ab5 G5', 'F5 - - - D5 - Bb4 -', 'Ab5 - G5 F5 C5 - F5 -', 'Eb5 - - - C5 - Eb5 -'), harm: bars('Bb3 Eb4 G4 Eb4 Bb3 Eb4 G4 Eb4', 'Bb3 D4 F4 D4 Bb3 D4 F4 D4', 'C4 F4 Ab4 F4 C4 F4 Ab4 F4', 'C4 Eb4 Ab4 Eb4 C4 Eb4 Ab4 Eb4'), bass: bars('Eb3 - - - Bb2 - - -', 'Bb2 - - - F2 - - -', 'F2 - - - C3 - - -', 'Ab2 - - - Eb3 - - -'), drum: 'k . h . s . h . k . h k s . h .' },
    E: { lead: bars('C5 - Eb5 - Ab5 - - -', 'Bb5 - - Ab5 F5 - D5 -', 'G5 - - - E5 - - -', 'C5 - - - - - - .'), harm: bars('C4 Eb4 Ab4 Eb4 C4 Eb4 Ab4 Eb4', 'Bb3 D4 F4 D4 Bb3 D4 F4 D4', 'C4 E4 G4 E4 C4 E4 G4 E4', 'C4 - E4 - G4 - - -'), bass: bars('Ab2 - - - Eb3 - - -', 'Bb2 - - - F2 - - -', 'C3 - - - G2 - - -', 'C3 - - - - - - -'), drum: bars('k . h . s . h .', 'k . h k s . h .', 'k . h . t . h .', 'k . . . . . . .') },
  },
  order: ['D', 'A', 'B', 'A', 'B', 'C', 'E', 'C', 'E'],
};

// Old Fathom: C minor at a run. The bridge (T1-T3) is hollow6's own theme stretched over the fight.
const FB_CM = 'C3 . C3 C3 . C3 . C3 C3 . C3 . Bb2 . G2 .', FB_AB = 'Ab2 . Ab2 Ab2 . Ab2 . Ab2 Ab2 . Ab2 . Eb3 . Ab2 .';
const FB_G = 'G2 . G2 G2 . G2 . G2 G2 . G2 . A2 . B2 .', FB_FM = 'F2 . F2 F2 . F2 . F2 F2 . F2 . C3 . F2 .', FB_BB = 'Bb2 . Bb2 Bb2 . Bb2 . Bb2 Bb2 . Bb2 . F2 . Bb2 .';
const FB_STAB = (a, b) => `${a} . . ${a} . . ${a} . ${b} . . ${b} . . ${b} .`;
const FB_DRUM = 'k . h . s . h k . k h . s . h h';
const finalboss = {
  bpm: 150, div: 4, vol: { lead: 0.125, harm: 0.05, bass: 0.33, drum: 0.6 },
  patterns: {
    D:  { lead: bars('G5 - - - - - . . . . . . . . . .', 'Ab5 - - - G5 - - - . . . . . . . .'), harm: bars(FB_STAB('C4', 'Eb4'), FB_STAB('C4', 'D4')), bass: bars('C3 - - - . . . . C3 - - - . . C3 C3', 'Ab2 - - - . . . . G2 . G2 . G2 G2 G2 G2'), drum: bars('k . . . t . . . k . . . t . t .', 'k . . . t . . . k . s . s s t t') },
    A1: { lead: bars('C5 . G4 C5 Eb5 - D5 C5 G5 - F5 Eb5 D5 - Eb5 -', 'C5 . G4 C5 Eb5 - F5 G5 Ab5 - G5 F5 Eb5 - D5 -'), harm: bars(FB_STAB('Eb4', 'G4'), FB_STAB('Eb4', 'G4')), bass: bars(FB_CM, FB_CM), drum: FB_DRUM },
    A2: { lead: bars('C5 . Ab4 C5 Eb5 - Ab5 - G5 - F5 Eb5 C5 - Eb5 -', 'D5 . G4 B4 D5 - F5 - G5 - F5 D5 B4 - . .'), harm: bars(FB_STAB('C4', 'Eb4'), FB_STAB('B3', 'D4')), bass: bars(FB_AB, FB_G), drum: bars(FB_DRUM, 'k . h . s . h k . k h . s s t t') },
    B1: { lead: bars('Ab5 - - G5 F5 - C5 - F5 - Ab5 - C6 - Bb5 Ab5', 'G5 - - F5 Eb5 - C5 - Eb5 - G5 - C6 - - -'), harm: bars(FB_STAB('C4', 'F4'), FB_STAB('C4', 'Eb4')), bass: bars(FB_FM, FB_CM), drum: FB_DRUM },
    B2: { lead: bars('C6 - - Bb5 Ab5 - Eb5 - Ab5 - C6 - Eb6 - C6 -', 'D6 - - C6 Bb5 - F5 - D5 - F5 - Bb5 - - -'), harm: bars(FB_STAB('C4', 'Eb4'), FB_STAB('D4', 'F4')), bass: bars(FB_AB, FB_BB), drum: FB_DRUM },
    B3: { lead: bars('Ab5 - F5 - C5 - F5 - Ab5 - G5 F5 Eb5 - C5 -', 'B4 - D5 - G5 - - - F5 - D5 - B4 - G4 -'), harm: bars(FB_STAB('C4', 'F4'), FB_STAB('B3', 'D4')), bass: bars(FB_FM, FB_G), drum: bars(FB_DRUM, 'k . h . s . h k k . s . s s t t') },
    T1: { lead: bars('G4 - - - - - - - C5 - - - - - - -', 'Eb5 - - - - - D5 - C5 - - - - - - -'), harm: bars('C4 . Eb4 . G4 . Eb4 . C4 . Eb4 . G4 . Eb4 .', 'C4 . Eb4 . Ab4 . Eb4 . C4 . Eb4 . Ab4 . Eb4 .'), bass: bars('C3 - - - - - C3 - G2 - - - - - G2 -', 'Ab2 - - - - - Ab2 - Eb3 - - - - - Eb3 -'), drum: 'k . h . h . k . s . h . h . h .' },
    T2: { lead: bars('G5 - - - - - - - Bb5 - - - Ab5 - G5 -', 'F5 - - - - - D5 - Bb4 - - - - - - -'), harm: bars('Bb3 . Eb4 . G4 . Eb4 . Bb3 . Eb4 . G4 . Eb4 .', 'Bb3 . D4 . F4 . D4 . Bb3 . D4 . F4 . D4 .'), bass: bars('Eb3 - - - - - Eb3 - Bb2 - - - - - Bb2 -', 'Bb2 - - - - - Bb2 - F2 - - - - - F2 -'), drum: 'k . h . h . k . s . h . h . h .' },
    T3: { lead: bars('C5 - Eb5 - Ab5 - - - C6 - - - Bb5 - Ab5 -', 'G5 - - - D5 - - - B5 - - - - - . .'), harm: bars('C4 . Eb4 . Ab4 . Eb4 . C4 . Eb4 . Ab4 . Eb4 .', 'B3 . D4 . G4 . D4 . B3 . D4 . G4 . D4 .'), bass: bars(FB_AB, FB_G), drum: bars('k . h . s . h . k . h . s . h h', 'k . k . s . s . k k s s s s t t') },
  },
  order: ['D', 'A1', 'A2', 'A1', 'A2', 'B1', 'B2', 'B1', 'B3', 'A1', 'A2', 'T1', 'T2', 'T1', 'T3', 'D', 'B1', 'B2', 'B1', 'B3', 'A1', 'A2', 'T1', 'T2', 'T3'],
};

// Ending: the title theme's opening call (D A F D, C A E) brought home to F major; H lifts it an octave.
const ending = {
  bpm: 88, div: 2, vol: { lead: 0.125, harm: 0.055, bass: 0.32, drum: 0.5 },
  patterns: {
    I: { lead: bars('. . . . . . . .', '. . . . . . . .', '. . . . . . . .', '. . . . C5 - F5 -'), harm: bars('Bb3 D4 F4 D4 Bb3 D4 F4 D4', 'A3 C4 F4 C4 G3 C4 E4 C4', 'Bb3 D4 F4 D4 Bb3 D4 F4 D4', 'G3 C4 E4 C4 A3 C4 F4 C4'), bass: bars('Bb2 - - - F2 - - -', 'F2 - - - C3 - - -', 'Bb2 - - - F2 - - -', 'C3 - - - F2 - - -'), drum: '. . . . h . . .' },
    A: { lead: bars('D5 - A4 - F5 - D5 -', 'C5 - A4 - E5 - - -', 'D5 - F5 - A5 - G5 F5', 'G5 - E5 - F5 - - -'), harm: bars('Bb3 D4 F4 D4 Bb3 D4 F4 D4', 'A3 C4 F4 C4 G3 C4 E4 C4', 'Bb3 D4 F4 D4 Bb3 D4 F4 D4', 'G3 C4 E4 C4 A3 C4 F4 C4'), bass: bars('Bb2 - - - F2 - - -', 'F2 - - - C3 - - -', 'Bb2 - - - F2 - - -', 'C3 - - - F2 - - -'), drum: 'k . h . s . h .' },
    B: { lead: bars('F5 - E5 D5 A4 - D5 -', 'C5 - - D5 E5 - C5 -', 'D5 - F5 - Bb5 - A5 F5', 'G5 - - - E5 - C5 -'), harm: bars('A3 D4 F4 D4 A3 D4 F4 D4', 'A3 C4 E4 C4 A3 C4 E4 C4', 'Bb3 D4 F4 D4 Bb3 D4 F4 D4', 'G3 C4 E4 C4 G3 C4 E4 C4'), bass: bars('D3 - - - A2 - - -', 'A2 - - - E2 - - -', 'Bb2 - - - F2 - - -', 'C3 - - - G2 - C3 -'), drum: 'k . h . s . h . k . h . s . h h' },
    C: { lead: bars('Bb4 - D5 - G5 - F5 D5', 'F5 - - E5 D5 - A4 -', 'G4 - Bb4 - Eb5 - D5 Bb4', 'C5 - - - E5 - G5 -'), harm: bars('Bb3 - D4 - G4 - D4 -', 'A3 - D4 - F4 - D4 -', 'Bb3 - Eb4 - G4 - Eb4 -', 'C4 - E4 - G4 - Bb3 -'), bass: bars('G2 - - - D3 - - -', 'D3 - - - A2 - - -', 'Eb3 - - - Bb2 - - -', 'C3 - - - G2 - - -'), drum: 'k . . . h . . . k . . . h . h .' },
    H: { lead: bars('D5 - A5 - F5 - D6 -', 'C6 - A5 - F5 - C5 -', 'E5 - G5 - C6 - Bb5 G5', 'A5 - G5 - F5 - - -'), harm: bars('Bb3 D4 F4 D4 Bb3 D4 F4 D4', 'A3 C4 F4 C4 A3 C4 F4 C4', 'Bb3 C4 E4 C4 Bb3 C4 E4 C4', 'A3 C4 F4 C4 A3 C4 F4 -'), bass: bars('Bb2 - - - F2 - - -', 'F2 - - - C3 - - -', 'C3 - - - G2 - - -', 'F2 - - - F2 - C3 -'), drum: 'k . h . s . h . k . h k s . h h' },
  },
  order: ['I', 'A', 'B', 'A', 'C', 'H', 'A', 'B', 'H'],
};

export const MUSIC = { title, town, hollow1, hollow2, hollow3, hollow4, hollow5, hollow6, boss, finalboss, victory, ending };
