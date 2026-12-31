// EMBERWAKE - music (lead engineer). Original chiptune loops for the tracker in src/engine/audio.js.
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

export const MUSIC = { title, town, hollow1, boss, victory };
