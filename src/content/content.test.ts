/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { describe, expect, it } from 'vitest';
import {
  FINGERING_PATTERNS,
  LESSONS,
  MINOR_PROGRESSION_CATALOG,
  PROGRESSION_CATALOG,
  SCALE_CARDS,
} from './index';
import {
  MINOR_PROGRESSION_IDS,
  PROGRESSION_IDS,
  SCALE_DEFINITIONS,
  SCALE_IDS,
  buildScale,
  chooseScaleTonic,
  formatNote,
  getCircleStep,
  getKeyInfo,
  getMinorProgression,
  getModeFromParentMajor,
  getProgression,
  getScaleDefinition,
  notePitchClass,
  parseNote,
  type PitchClass,
  type ScaleId,
} from '../domain/music';

const FORBIDDEN_PATTERNS: readonly RegExp[] = [
  /мексилидийск/i,
  /\bTODO\b/,
  /\bFIXME\b/,
  /lorem\s+ipsum/i,
];

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap(collectStrings);
  }
  if (value !== null && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).flatMap(
      collectStrings,
    );
  }
  return [];
}

function expectNonEmptyString(value: string, label: string): void {
  expect(typeof value, label).toBe('string');
  expect(value.trim().length, label).toBeGreaterThan(0);
}

function requireLesson(id: string) {
  const lesson = LESSONS.find((item) => item.id === id);
  if (!lesson) {
    throw new Error(`Missing lesson: ${id}`);
  }
  return lesson;
}

function requireCard(id: ScaleId) {
  const card = SCALE_CARDS.find((item) => item.id === id);
  if (!card) {
    throw new Error(`Missing scale card: ${id}`);
  }
  return card;
}

const CHORD_INTERVALS: Readonly<Record<'major' | 'minor' | 'diminished', readonly number[]>> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
};

function chordPitchClasses(chordName: string): PitchClass[] {
  const match = /^([A-G])([#b]?)(m|dim)?$/.exec(chordName);
  if (!match) {
    throw new Error(`Unsupported chord name in content test: ${chordName}`);
  }
  const root = parseNote(`${match[1]}${match[2]}`);
  const quality =
    match[3] === 'm' ? 'minor' : match[3] === 'dim' ? 'diminished' : 'major';
  const rootPc = notePitchClass(root);
  return CHORD_INTERVALS[quality].map(
    (semitones) => ((rootPc + semitones) % 12) as PitchClass,
  );
}

describe('content schema data integrity', () => {
  it('keeps source files free of forbidden placeholders and UI imports', () => {
    const contentDir = join(process.cwd(), 'src', 'content');
    const sourceFiles = readdirSync(contentDir).filter(
      (name) => name.endsWith('.ts') && !name.endsWith('.test.ts'),
    );

    expect(sourceFiles.length).toBeGreaterThan(0);

    for (const fileName of sourceFiles) {
      const source = readFileSync(join(contentDir, fileName), 'utf8');
      for (const pattern of FORBIDDEN_PATTERNS) {
        expect(source, `${fileName} matches ${pattern}`).not.toMatch(pattern);
      }
      expect(source, `${fileName} must not import React`).not.toMatch(
        /from\s+['"]react(-dom)?['"]/,
      );
    }
  });

  it('contains no forbidden words or placeholder text in exported data', () => {
    const strings = collectStrings([
      LESSONS,
      SCALE_CARDS,
      PROGRESSION_CATALOG,
      FINGERING_PATTERNS,
    ]);

    expect(strings.length).toBeGreaterThan(0);
    for (const value of strings) {
      for (const pattern of FORBIDDEN_PATTERNS) {
        expect(value, `value matches ${pattern}`).not.toMatch(pattern);
      }
    }
  });
});

describe('lessons content (FR-2)', () => {
  it('contains 7-8 lessons with unique ids, sequential order and all required fields', () => {
    expect(LESSONS.length).toBeGreaterThanOrEqual(7);
    expect(LESSONS.length).toBeLessThanOrEqual(8);

    const ids = LESSONS.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(LESSONS.map((lesson) => lesson.order)).toEqual(
      LESSONS.map((_, index) => index + 1),
    );

    for (const lesson of LESSONS) {
      expectNonEmptyString(lesson.id, `${lesson.id}.id`);
      expectNonEmptyString(lesson.title, `${lesson.id}.title`);
      expectNonEmptyString(lesson.goal, `${lesson.id}.goal`);
      expectNonEmptyString(lesson.explanation, `${lesson.id}.explanation`);
      expectNonEmptyString(lesson.rule, `${lesson.id}.rule`);
      expectNonEmptyString(lesson.circleExample, `${lesson.id}.circleExample`);
    }
  });

  it('has 1-2 exercises per lesson with unique ids and non-empty answers and explanations', () => {
    const exerciseIds: string[] = [];

    for (const lesson of LESSONS) {
      expect(lesson.exercises.length, `${lesson.id} exercises`).toBeGreaterThanOrEqual(1);
      expect(lesson.exercises.length, `${lesson.id} exercises`).toBeLessThanOrEqual(2);

      for (const exercise of lesson.exercises) {
        exerciseIds.push(exercise.id);
        expectNonEmptyString(exercise.id, `${exercise.id}.id`);
        expectNonEmptyString(exercise.prompt, `${exercise.id}.prompt`);
        expectNonEmptyString(exercise.answer, `${exercise.id}.answer`);
        expectNonEmptyString(exercise.explanation, `${exercise.id}.explanation`);
      }
    }

    expect(new Set(exerciseIds).size).toBe(exerciseIds.length);
  });

  it('covers all FR-2 topics and matches core theory in concrete exercises', () => {
    expect(LESSONS.map((lesson) => lesson.id)).toEqual([
      'why-circle',
      'circle-order',
      'find-iv-v-vi',
      'build-progressions',
      'ii-v-i',
      'neighbor-keys',
      'circle-to-modes',
      'practice-session',
    ]);

    const why = requireLesson('why-circle');
    expect(why.exercises[0].answer).toContain(
      getKeyInfo(parseNote('C')).relativeMinorName,
    );

    const order = requireLesson('circle-order');
    const dClockwise = getCircleStep(parseNote('D'), 'clockwise');
    expect(order.exercises[0].answer).toContain(formatNote(dClockwise.next));
    expect(dClockwise.signatureDelta).toBe(1);
    const gbClockwise = getCircleStep(parseNote('Gb'), 'clockwise');
    expect(order.exercises[1].answer).toContain(formatNote(gbClockwise.next));
    expect(getKeyInfo(parseNote('Gb')).keySignature.count).toBe(6);
    expect(gbClockwise.nextSignature.count).toBe(5);

    const neighbors = requireLesson('find-iv-v-vi');
    const aInfo = getKeyInfo(parseNote('A'));
    expect(neighbors.exercises[0].answer).toContain(formatNote(aInfo.subdominant));
    expect(neighbors.exercises[0].answer).toContain(formatNote(aInfo.dominant));
    expect(neighbors.exercises[0].answer).toContain(aInfo.relativeMinorName);
    const ebInfo = getKeyInfo(parseNote('Eb'));
    expect(neighbors.exercises[1].answer).toContain(formatNote(ebInfo.subdominant));
    expect(neighbors.exercises[1].answer).toContain(formatNote(ebInfo.dominant));
    expect(neighbors.exercises[1].answer).toContain(ebInfo.relativeMinorName);

    const progressions = requireLesson('build-progressions');
    expect(progressions.exercises[0].answer).toBe(
      getProgression(parseNote('D'), 'I-V-vi-IV')
        .chords.map((chord) => chord.name)
        .join('–'),
    );
    expect(progressions.exercises[1].answer).toBe(
      getProgression(parseNote('F'), 'I-IV-V')
        .chords.map((chord) => chord.name)
        .join('–'),
    );

    const twoFiveOne = requireLesson('ii-v-i');
    expect(twoFiveOne.exercises[0].answer).toBe(
      getProgression(parseNote('Bb'), 'ii-V-I')
        .chords.map((chord) => chord.name)
        .join('–'),
    );

    const neighborKeys = requireLesson('neighbor-keys');
    const aClockwise = getCircleStep(parseNote('A'), 'clockwise');
    expect(neighborKeys.exercises[0].answer).toContain(formatNote(aClockwise.next));
    expect(aClockwise.signatureDelta).toBe(1);
    const fSharpClockwise = getCircleStep(parseNote('F#'), 'clockwise');
    expect(fSharpClockwise.enharmonicReplacement).toBe(true);
    expect(neighborKeys.exercises[1].answer).toContain(
      formatNote(fSharpClockwise.next),
    );
    expect(neighborKeys.exercises[1].answer).toContain(
      formatNote(fSharpClockwise.circleSpelling),
    );
    expect(neighborKeys.exercises[1].answer).toMatch(/энгармоническ/i);

    const modes = requireLesson('circle-to-modes');
    const aAeolian = getModeFromParentMajor(parseNote('C'), 'aeolian');
    expect(modes.exercises[0].answer).toContain(formatNote(aAeolian.tonic));
    expect(modes.exercises[0].answer).toContain('Aeolian');
    expect(modes.exercises[0].answer).toContain(
      getKeyInfo(parseNote('C')).relativeMinorName,
    );
    expect(modes.exercises[1].answer).toContain(
      buildScale(parseNote('C'), 'dorian').map(formatNote).join('–'),
    );
    expect(modes.exercises[1].answer).toContain(
      getModeFromParentMajor(parseNote('C'), 'dorian')
        .notes.map(formatNote)
        .join('–'),
    );

    const practice = requireLesson('practice-session');
    expect(practice.exercises[0].answer).toContain(
      getProgression(parseNote('G'), 'I-vi-ii-V')
        .chords.map((chord) => chord.name)
        .join('–'),
    );
    expect(practice.exercises[1].answer).toContain(
      getProgression(parseNote('D'), 'ii-V-I')
        .chords.map((chord) => chord.name)
        .join('–'),
    );
    expect(practice.exercises[1].answer).toContain(
      formatNote(getModeFromParentMajor(parseNote('D'), 'dorian').tonic),
    );
    expect(practice.exercises[1].answer).toContain('E Dorian');
  });
});

describe('scale cards content (FR-3)', () => {
  const expectedCards: Readonly<
    Record<ScaleId, { russianName: string; englishName: string; characteristicDegree: string }>
  > = {
    ionian: { russianName: 'Ионийский', englishName: 'Ionian', characteristicDegree: '7' },
    dorian: { russianName: 'Дорийский', englishName: 'Dorian', characteristicDegree: '6' },
    phrygian: { russianName: 'Фригийский', englishName: 'Phrygian', characteristicDegree: 'b2' },
    lydian: { russianName: 'Лидийский', englishName: 'Lydian', characteristicDegree: '#4' },
    mixolydian: {
      russianName: 'Миксолидийский',
      englishName: 'Mixolydian',
      characteristicDegree: 'b7',
    },
    aeolian: { russianName: 'Эолийский', englishName: 'Aeolian', characteristicDegree: 'b6' },
    locrian: { russianName: 'Локрийский', englishName: 'Locrian', characteristicDegree: 'b5' },
    majorPentatonic: {
      russianName: 'Мажорная пентатоника',
      englishName: 'Major pentatonic',
      characteristicDegree: '3',
    },
    minorPentatonic: {
      russianName: 'Минорная пентатоника',
      englishName: 'Minor pentatonic',
      characteristicDegree: 'b3',
    },
  };

  it('has exactly all nine scales with unique ids and complete required fields', () => {
    expect(SCALE_CARDS).toHaveLength(9);
    expect(SCALE_CARDS.map((card) => card.id)).toEqual([...SCALE_IDS]);
    expect(new Set(SCALE_CARDS.map((card) => card.id)).size).toBe(9);

    for (const card of SCALE_CARDS) {
      const expected = expectedCards[card.id];
      expect(card.russianName, `${card.id}.russianName`).toBe(expected.russianName);
      expect(card.englishName, `${card.id}.englishName`).toBe(expected.englishName);
      expect(card.characteristicDegree, `${card.id}.characteristicDegree`).toBe(
        expected.characteristicDegree,
      );
      expectNonEmptyString(
        card.characteristicDegreeDescription,
        `${card.id}.characteristicDegreeDescription`,
      );
      expectNonEmptyString(card.sound, `${card.id}.sound`);
      expect(card.applications.length, `${card.id} applications`).toBeGreaterThanOrEqual(2);
      expect(card.applications.length, `${card.id} applications`).toBeLessThanOrEqual(3);
    }
  });

  it('keeps characteristic degrees and formulas aligned with the core', () => {
    const canonicalFormulas: Readonly<Record<ScaleId, { semitones: number[]; degrees: string[] }>> = {
      ionian: { semitones: [0, 2, 4, 5, 7, 9, 11], degrees: ['1', '2', '3', '4', '5', '6', '7'] },
      dorian: { semitones: [0, 2, 3, 5, 7, 9, 10], degrees: ['1', '2', 'b3', '4', '5', '6', 'b7'] },
      phrygian: { semitones: [0, 1, 3, 5, 7, 8, 10], degrees: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'] },
      lydian: { semitones: [0, 2, 4, 6, 7, 9, 11], degrees: ['1', '2', '3', '#4', '5', '6', '7'] },
      mixolydian: { semitones: [0, 2, 4, 5, 7, 9, 10], degrees: ['1', '2', '3', '4', '5', '6', 'b7'] },
      aeolian: { semitones: [0, 2, 3, 5, 7, 8, 10], degrees: ['1', '2', 'b3', '4', '5', 'b6', 'b7'] },
      locrian: { semitones: [0, 1, 3, 5, 6, 8, 10], degrees: ['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7'] },
      majorPentatonic: { semitones: [0, 2, 4, 7, 9], degrees: ['1', '2', '3', '5', '6'] },
      minorPentatonic: { semitones: [0, 3, 5, 7, 10], degrees: ['1', 'b3', '4', '5', 'b7'] },
    };

    expect(SCALE_DEFINITIONS).toHaveLength(9);
    for (const scaleId of SCALE_IDS) {
      const definition = getScaleDefinition(scaleId);
      expect(definition.semitones).toEqual(canonicalFormulas[scaleId].semitones);
      expect(definition.degrees).toEqual(canonicalFormulas[scaleId].degrees);

      const card = requireCard(scaleId);
      expect(definition.degrees).toContain(card.characteristicDegree);
    }
  });

  it('has 2-3 applications per scale with unique ids, roman numerals, chords in C and descriptions', () => {
    const applicationIds: string[] = [];

    for (const card of SCALE_CARDS) {
      for (const application of card.applications) {
        applicationIds.push(application.id);
        expectNonEmptyString(application.id, `${card.id}.application.id`);
        expectNonEmptyString(application.title, `${application.id}.title`);
        expectNonEmptyString(application.romanNumerals, `${application.id}.romanNumerals`);
        expectNonEmptyString(application.chordsInC, `${application.id}.chordsInC`);
        expectNonEmptyString(application.description, `${application.id}.description`);

        const romanCount = application.romanNumerals.split('–').length;
        const chordCount = application.chordsInC.split('–').length;
        expect(romanCount, `${application.id} roman/chord count`).toBe(chordCount);
      }
    }

    expect(new Set(applicationIds).size).toBe(applicationIds.length);
  });

  it('uses only diatonic chords for modal applications and appropriate context scales for pentatonics', () => {
    const contextScale: Readonly<Record<ScaleId, ScaleId>> = {
      ionian: 'ionian',
      dorian: 'dorian',
      phrygian: 'phrygian',
      lydian: 'lydian',
      mixolydian: 'mixolydian',
      aeolian: 'aeolian',
      locrian: 'locrian',
      majorPentatonic: 'ionian',
      minorPentatonic: 'aeolian',
    };

    for (const card of SCALE_CARDS) {
      const scalePitchClasses = new Set(
        buildScale(parseNote('C'), contextScale[card.id]).map(notePitchClass),
      );

      for (const application of card.applications) {
        const romanNumerals = application.romanNumerals.split('–');
        const chordNames = application.chordsInC.split('–');

        for (let index = 0; index < chordNames.length; index += 1) {
          const chordName = chordNames[index];
          const romanNumeral = romanNumerals[index];
          const isMinorOrDiminished = /(m|dim)$/.test(chordName);
          const romanLetter = romanNumeral
            .replace('°', '')
            .replace(/^[b#]/, '')[0];
          expect(
            romanLetter === romanLetter.toUpperCase(),
            `${application.id}: roman numeral ${romanNumeral} must match ${chordName}`,
          ).toBe(!isMinorOrDiminished);

          for (const pitchClass of chordPitchClasses(chordName)) {
            expect(
              scalePitchClasses.has(pitchClass),
              `${application.id}: ${chordName} must fit C ${contextScale[card.id]}`,
            ).toBe(true);
          }
        }
      }
    }
  });
});

describe('progression catalog (FR-1 / FR-3 / P2-05)', () => {
  it('covers all four FR-2 progressions with unique ids and complete fields', () => {
    expect(PROGRESSION_CATALOG.length).toBeGreaterThanOrEqual(4);
    expect(new Set(PROGRESSION_CATALOG.map((entry) => entry.id)).size).toBe(
      PROGRESSION_CATALOG.length,
    );
    expect(PROGRESSION_CATALOG.map((entry) => entry.id).sort()).toEqual(
      [...PROGRESSION_IDS].sort(),
    );

    for (const entry of PROGRESSION_CATALOG) {
      expectNonEmptyString(entry.id, 'progression.id');
      expectNonEmptyString(entry.title, `${entry.id}.title`);
      expectNonEmptyString(entry.description, `${entry.id}.description`);
      expectNonEmptyString(entry.usage, `${entry.id}.usage`);
      expect(entry.romanNumerals.length).toBeGreaterThanOrEqual(3);
      expect(entry.chordsInC.length).toBe(entry.romanNumerals.length);
    }
  });

  it('matches core roman numerals and chords in C for every progression', () => {
    for (const entry of PROGRESSION_CATALOG) {
      const core = getProgression(parseNote('C'), entry.id);
      expect(entry.romanNumerals).toEqual(core.romanNumerals);
      expect(entry.chordsInC).toEqual(core.chords.map((chord) => chord.name));
    }
  });

  it('keeps explicit spellings compatible with the core', () => {
    const fSharpTonic = chooseScaleTonic(6, 'ionian', 'sharp');
    const gbTonic = chooseScaleTonic(6, 'ionian', 'flat');
    expect(formatNote(fSharpTonic)).toBe('F#');
    expect(formatNote(gbTonic)).toBe('Gb');
  });

  it('covers natural minor progressions with A-minor examples', () => {
    expect(MINOR_PROGRESSION_CATALOG.length).toBeGreaterThanOrEqual(4);
    expect(
      new Set(MINOR_PROGRESSION_CATALOG.map((entry) => entry.id)).size,
    ).toBe(MINOR_PROGRESSION_CATALOG.length);
    expect(MINOR_PROGRESSION_CATALOG.map((entry) => entry.id).sort()).toEqual(
      [...MINOR_PROGRESSION_IDS].sort(),
    );

    for (const entry of MINOR_PROGRESSION_CATALOG) {
      expectNonEmptyString(entry.id, 'minorProgression.id');
      expectNonEmptyString(entry.title, `${entry.id}.title`);
      expectNonEmptyString(entry.description, `${entry.id}.description`);
      expectNonEmptyString(entry.usage, `${entry.id}.usage`);
      expect(entry.romanNumerals.length).toBeGreaterThanOrEqual(3);
      expect(entry.chordsInA.length).toBe(entry.romanNumerals.length);

      const core = getMinorProgression(parseNote('A'), entry.id);
      expect(entry.romanNumerals).toEqual(core.romanNumerals);
      expect(entry.chordsInA).toEqual(core.chords.map((chord) => chord.name));
    }
  });

  it('uses parallel-key terminology instead of relative-key wording', () => {
    const strings = collectStrings({
      LESSONS,
      SCALE_CARDS,
      PROGRESSION_CATALOG,
      MINOR_PROGRESSION_CATALOG,
    });
    const relativeKeyWord = /относительн(?:ый|ые|ого|ым|ому|ая|ую|ой|ых|ыми)/i;

    expect(strings.length).toBeGreaterThan(0);
    expect(
      strings.filter((value) => relativeKeyWord.test(value)),
      'use «параллельный» for relative keys in Russian',
    ).toEqual([]);
    expect(
      strings.some((value) => /параллельн(?:ый|ые|ого|ым|ому|ая|ую|ой|ых|ыми)/i.test(value)),
    ).toBe(true);
  });
});
