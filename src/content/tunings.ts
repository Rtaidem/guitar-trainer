import {
  parseNote,
  type TuningInstrument,
  type TuningPreset,
  type TuningString,
} from '../domain/music';

function string(number: number, note: string, octave: number): TuningString {
  return { number, note: parseNote(note), octave };
}

function guitarTuning(
  id: string,
  name: string,
  strings: readonly [string, number][],
): TuningPreset {
  return {
    id,
    instrument: 'guitar',
    stringCount: 6,
    name,
    strings: strings.map(([note, octave], index) =>
      string(6 - index, note, octave),
    ),
  };
}

function bassTuning(
  id: string,
  stringCount: 4 | 5,
  name: string,
  strings: readonly [string, number][],
): TuningPreset {
  return {
    id,
    instrument: 'bass',
    stringCount,
    name,
    strings: strings.map(([note, octave], index) =>
      string(stringCount - index, note, octave),
    ),
  };
}

export const GUITAR_TUNINGS: readonly TuningPreset[] = [
  guitarTuning('guitar-standard', 'Стандартный E (E A D G B E)', [
    ['E', 2],
    ['A', 2],
    ['D', 3],
    ['G', 3],
    ['B', 3],
    ['E', 4],
  ]),
  guitarTuning('guitar-drop-d', 'Drop D (D A D G B E)', [
    ['D', 2],
    ['A', 2],
    ['D', 3],
    ['G', 3],
    ['B', 3],
    ['E', 4],
  ]),
  guitarTuning(
    'guitar-eb-standard',
    'Eb стандарт (Eb Ab Db Gb Bb Eb)',
    [
      ['Eb', 2],
      ['Ab', 2],
      ['Db', 3],
      ['Gb', 3],
      ['Bb', 3],
      ['Eb', 4],
    ],
  ),
  guitarTuning(
    'guitar-drop-c-sharp',
    'Drop C# / Db (C# G# C# F# A# D#)',
    [
      ['C#', 2],
      ['G#', 2],
      ['C#', 3],
      ['F#', 3],
      ['A#', 3],
      ['D#', 4],
    ],
  ),
  guitarTuning('guitar-d-standard', 'D стандарт (D G C F A D)', [
    ['D', 2],
    ['G', 2],
    ['C', 3],
    ['F', 3],
    ['A', 3],
    ['D', 4],
  ]),
  guitarTuning('guitar-drop-c', 'Drop C (C G C F A D)', [
    ['C', 2],
    ['G', 2],
    ['C', 3],
    ['F', 3],
    ['A', 3],
    ['D', 4],
  ]),
  guitarTuning('guitar-open-d', 'Open D (D A D F# A D)', [
    ['D', 2],
    ['A', 2],
    ['D', 3],
    ['F#', 3],
    ['A', 3],
    ['D', 4],
  ]),
  guitarTuning('guitar-open-g', 'Open G (D G D G B D)', [
    ['D', 2],
    ['G', 2],
    ['D', 3],
    ['G', 3],
    ['B', 3],
    ['D', 4],
  ]),
  guitarTuning('guitar-open-e', 'Open E (E B E G# B E)', [
    ['E', 2],
    ['B', 2],
    ['E', 3],
    ['G#', 3],
    ['B', 3],
    ['E', 4],
  ]),
  guitarTuning('guitar-dadgad', 'DADGAD (D A D G A D)', [
    ['D', 2],
    ['A', 2],
    ['D', 3],
    ['G', 3],
    ['A', 3],
    ['D', 4],
  ]),
];

export const BASS_4_TUNINGS: readonly TuningPreset[] = [
  bassTuning('bass4-standard', 4, 'Стандартный E (E A D G)', [
    ['E', 1],
    ['A', 1],
    ['D', 2],
    ['G', 2],
  ]),
  bassTuning('bass4-drop-d', 4, 'Drop D (D A D G)', [
    ['D', 1],
    ['A', 1],
    ['D', 2],
    ['G', 2],
  ]),
  bassTuning('bass4-eb-standard', 4, 'Eb стандарт (Eb Ab Db Gb)', [
    ['Eb', 1],
    ['Ab', 1],
    ['Db', 2],
    ['Gb', 2],
  ]),
  bassTuning('bass4-d-standard', 4, 'D стандарт (D G C F)', [
    ['D', 1],
    ['G', 1],
    ['C', 2],
    ['F', 2],
  ]),
];

export const BASS_5_TUNINGS: readonly TuningPreset[] = [
  bassTuning('bass5-standard', 5, 'Стандартный B (B E A D G)', [
    ['B', 0],
    ['E', 1],
    ['A', 1],
    ['D', 2],
    ['G', 2],
  ]),
  bassTuning('bass5-drop-a', 5, 'Drop A (A E A D G)', [
    ['A', 0],
    ['E', 1],
    ['A', 1],
    ['D', 2],
    ['G', 2],
  ]),
  bassTuning('bass5-eb-standard', 5, 'Eb стандарт (Bb Eb Ab Db Gb)', [
    ['Bb', 0],
    ['Eb', 1],
    ['Ab', 1],
    ['Db', 2],
    ['Gb', 2],
  ]),
];

export const ALL_TUNINGS: readonly TuningPreset[] = [
  ...GUITAR_TUNINGS,
  ...BASS_4_TUNINGS,
  ...BASS_5_TUNINGS,
];

export function getTunings(
  instrument: TuningInstrument,
  bassStringCount: 4 | 5 = 4,
): readonly TuningPreset[] {
  if (instrument === 'guitar') {
    return GUITAR_TUNINGS;
  }
  return bassStringCount === 5 ? BASS_5_TUNINGS : BASS_4_TUNINGS;
}

export function getDefaultTuning(
  instrument: TuningInstrument,
  bassStringCount: 4 | 5 = 4,
): TuningPreset {
  const tunings = getTunings(instrument, bassStringCount);
  const first = tunings[0];
  if (!first) {
    throw new Error(`No tunings for ${instrument}`);
  }
  return first;
}
