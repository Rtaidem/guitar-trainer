import type {
  MinorProgressionCatalogEntry,
  ProgressionCatalogEntry,
} from './types';

export const PROGRESSION_CATALOG: readonly ProgressionCatalogEntry[] = [
  {
    id: 'I-V-vi-IV',
    title: 'I–V–vi–IV',
    romanNumerals: ['I', 'V', 'vi', 'IV'],
    chordsInC: ['C', 'G', 'Am', 'F'],
    description:
      'Круговой оборот с плавным чередованием мажорных аккордов и параллельного минора vi.',
    usage:
      'Универсальная основа для песен и импровизации: хорошо звучит в любой мажорной тональности и легко узнаётся на слух.',
  },
  {
    id: 'I-IV-V',
    title: 'I–IV–V',
    romanNumerals: ['I', 'IV', 'V'],
    chordsInC: ['C', 'F', 'G'],
    description:
      'Базовый мажорный каданс из трёх главных ступеней: тоники, субдоминанты и доминанты.',
    usage:
      'Подходит для простых мелодий, фолк- и рок-оборотов; удобно использовать как первые аккорды для освоения круга.',
  },
  {
    id: 'ii-V-I',
    title: 'ii–V–I',
    romanNumerals: ['ii', 'V', 'I'],
    chordsInC: ['Dm', 'G', 'C'],
    description:
      'Оборот с движением корней вверх по квартам, то есть против часовой стрелки по кругу.',
    usage:
      'Классическое разрешение в джазе и популярной музыке; тренирует переходы ii → V → I и помогает слышать направление к тонике.',
  },
  {
    id: 'I-vi-ii-V',
    title: 'I–vi–ii–V',
    romanNumerals: ['I', 'vi', 'ii', 'V'],
    chordsInC: ['C', 'Am', 'Dm', 'G'],
    description:
      'Последовательность с параллельным минором и плавным возвратом к доминанте.',
    usage:
      'Часто используется как полный оборот перед возвращением к тонике; хорош для упражнений с арпеджио и сменой аккордов.',
  },
];

/**
 * Progressions of natural (Aeolian) minor. The reference tonality is A minor,
 * so the example chords are given in A minor rather than in C major.
 */
export const MINOR_PROGRESSION_CATALOG: readonly MinorProgressionCatalogEntry[] =
  [
    {
      id: 'i-VI-III-VII',
      title: 'i–VI–III–VII',
      romanNumerals: ['i', 'VI', 'III', 'VII'],
      chordsInA: ['Am', 'F', 'C', 'G'],
      description:
        'Минорный круг по ступеням натурального минора: i → VI → III → VII.',
      usage:
        'Популярный минорный оборот в рок-, поп- и фолк-музыке; удобен для импровизации по A Aeolian.',
    },
    {
      id: 'i-iv-v',
      title: 'i–iv–v',
      romanNumerals: ['i', 'iv', 'v'],
      chordsInA: ['Am', 'Dm', 'Em'],
      description:
        'Три главные ступени натурального минора: тоника, субдоминанта и минорная доминанта.',
      usage:
        'Базовый минорный каданс; подчёркивает натуральный (эолийский) минор без повышенной VII ступени.',
    },
    {
      id: 'i-VII-VI',
      title: 'i–VII–VI',
      romanNumerals: ['i', 'VII', 'VI'],
      chordsInA: ['Am', 'G', 'F'],
      description:
        'Нисходящее движение по ступеням натурального минора от тоники к VI ступени.',
      usage:
        'Тёплый минорный оборот, часто встречается в балладах и рок-музыке.',
    },
    {
      id: 'i-VI-VII',
      title: 'i–VI–VII',
      romanNumerals: ['i', 'VI', 'VII'],
      chordsInA: ['Am', 'F', 'G'],
      description:
        'Минорная тоника с двумя мажорными аккордами — VI и VII ступенями.',
      usage:
        'Создаёт ощущение подъёма перед возвратом к минорной тонике; хорошо подходит для припевов.',
    },
  ];
