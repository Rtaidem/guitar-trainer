import type { ScaleCard } from './types';

export const SCALE_CARDS: readonly ScaleCard[] = [
  {
    id: 'ionian',
    russianName: 'Ионийский',
    englishName: 'Ionian',
    characteristicDegree: '7',
    characteristicDegreeDescription:
      'Большая септима (7) и натуральная IV ступень: в отличие от миксолидийского здесь нет b7, а в отличие от лидийского — нет #4.',
    sound:
      'Светлое, устойчивое мажорное звучание; основа мажорной гаммы и большинства популярных мелодий. Подходит для солнечных, торжественных и спокойных тем.',
    applications: [
      {
        id: 'ionian-I-IV-V',
        title: 'Каданс I–IV–V',
        romanNumerals: 'I–IV–V',
        chordsInC: 'C–F–G',
        description:
          'Базовая мажорная последовательность из трёх главных ступеней; хорошо ложится на ионийский лад и мажорную пентатонику.',
      },
      {
        id: 'ionian-I-V-vi-IV',
        title: 'Круговой оборот',
        romanNumerals: 'I–V–vi–IV',
        chordsInC: 'C–G–Am–F',
        description:
          'Мягкий оборот с параллельным минором vi: добавляет минорный оттенок, не теряя мажорного центра.',
      },
      {
        id: 'ionian-I-vi-ii-V',
        title: 'Диатоническая импровизация',
        romanNumerals: 'I–vi–ii–V',
        chordsInC: 'C–Am–Dm–G',
        description:
          'Ионийский лад удобен для диатонических мелодий и импровизации поверх аккордов тональности.',
      },
    ],
  },
  {
    id: 'dorian',
    russianName: 'Дорийский',
    englishName: 'Dorian',
    characteristicDegree: '6',
    characteristicDegreeDescription:
      'Натуральная шестая ступень (6) при минорной терции (b3) и малой септиме (b7) отличает дорийский от эолийского, где шестая понижена (b6).',
    sound:
      'Минорное звучание с лёгким светлым, фольклорным и блюзовым оттенком; часто воспринимается как минор с мажорной шестой ступенью.',
    applications: [
      {
        id: 'dorian-i-IV',
        title: 'Минор с мажорной IV',
        romanNumerals: 'i–IV',
        chordsInC: 'Cm–F',
        description:
          'Характерный дорийский оборот: мажорный аккорд F содержит натуральную шестую ступень A (6).',
      },
      {
        id: 'dorian-i-bVII-IV',
        title: 'Модальный вамп',
        romanNumerals: 'i–bVII–IV',
        chordsInC: 'Cm–Bb–F',
        description:
          'Плавное движение по ступеням с мажорной IV; хорошо подходит для продолжительного модального вампа.',
      },
      {
        id: 'dorian-i-ii',
        title: 'Два минорных аккорда',
        romanNumerals: 'i–ii',
        chordsInC: 'Cm–Dm',
        description:
          'Дорийская шестая A окрашивает аккорд Dm (D–F–A), создавая мягкое минорное движение.',
      },
    ],
  },
  {
    id: 'phrygian',
    russianName: 'Фригийский',
    englishName: 'Phrygian',
    characteristicDegree: 'b2',
    characteristicDegreeDescription:
      'Малая вторая ступень (b2) вплотную к тонике создаёт характерный полутоновый интервал и отличает фригийский от эолийского.',
    sound:
      'Тёмное, напряжённое, испанское и средиземноморское звучание; сильное тяготение b2 в тонику.',
    applications: [
      {
        id: 'phrygian-i-bII',
        title: 'Полутоновый переход в bII',
        romanNumerals: 'i–bII',
        chordsInC: 'Cm–Db',
        description:
          'Переход из минорной тоники в мажорный аккорд bII — самый узнаваемый фригийский оборот.',
      },
      {
        id: 'phrygian-i-bIII-bII',
        title: 'Через bIII к bII',
        romanNumerals: 'i–bIII–bII',
        chordsInC: 'Cm–Eb–Db',
        description:
          'Мажорная bIII и мажорная bII усиливают фригийскую окраску и заканчиваются полутоновым разрешением bII в i.',
      },
      {
        id: 'phrygian-i-bVI-bIII',
        title: 'Мажорные bVI и bIII',
        romanNumerals: 'i–bVI–bIII',
        chordsInC: 'Cm–Ab–Eb',
        description:
          'Минорная тоника с мажорными bVI и bIII; понижённая вторая ступень (Db) окрашивает мелодию.',
      },
    ],
  },
  {
    id: 'lydian',
    russianName: 'Лидийский',
    englishName: 'Lydian',
    characteristicDegree: '#4',
    characteristicDegreeDescription:
      'Повышенная четвёртая ступень (#4) образует тритон от тоники и отличает лидийский от ионийского.',
    sound:
      'Светлое, воздушное, немного парящее звучание; #4 придаёт мажору сказочный или кинематографический оттенок.',
    applications: [
      {
        id: 'lydian-I-II',
        title: 'Мажорная II ступень',
        romanNumerals: 'I–II',
        chordsInC: 'C–D',
        description:
          'Мажорный аккорд II ступени содержит #4 (F# в C lydian) — характерный лидийский оборот.',
      },
      {
        id: 'lydian-I-II-I',
        title: 'Возврат к тонике',
        romanNumerals: 'I–II–I',
        chordsInC: 'C–D–C',
        description:
          'Возврат к тонике после II подчёркивает лидийскую окраску без смены тонального центра.',
      },
      {
        id: 'lydian-I-vi-II',
        title: 'Через параллельный минор',
        romanNumerals: 'I–vi–II',
        chordsInC: 'C–Am–D',
        description:
          'Мягкий переход через vi к мажорной II ступени; #4 остаётся в мелодии и гармонии аккорда D.',
      },
    ],
  },
  {
    id: 'mixolydian',
    russianName: 'Миксолидийский',
    englishName: 'Mixolydian',
    characteristicDegree: 'b7',
    characteristicDegreeDescription:
      'Малая септима (b7) отличает миксолидийский от ионийского; при этом терция остаётся большой (3).',
    sound:
      'Мажорное звучание с блюзовым, рок- и фолк-оттенком; «мажор с пониженной септимой» часто используется в вампах и импровизации поверх доминантсептаккордов.',
    applications: [
      {
        id: 'mixolydian-I-bVII',
        title: 'Вамп I–bVII',
        romanNumerals: 'I–bVII',
        chordsInC: 'C–Bb',
        description:
          'Мажорная тоника и мажорный аккорд bVII — типичный миксолидийский вамп.',
      },
      {
        id: 'mixolydian-I-IV-bVII',
        title: 'Мажорное движение по ступеням',
        romanNumerals: 'I–IV–bVII',
        chordsInC: 'C–F–Bb',
        description:
          'Плавное движение по мажорным аккордам с bVII; хорошо звучит в рок- и фолк-контексте.',
      },
      {
        id: 'mixolydian-I-bVII-IV',
        title: 'Обратный порядок',
        romanNumerals: 'I–bVII–IV',
        chordsInC: 'C–Bb–F',
        description:
          'Движение с bVII к IV; b7 (Bb) окрашивает тонику C в звучание доминантсептаккорда.',
      },
    ],
  },
  {
    id: 'aeolian',
    russianName: 'Эолийский',
    englishName: 'Aeolian',
    characteristicDegree: 'b6',
    characteristicDegreeDescription:
      'Малая шестая ступень (b6) отличает эолийский (натуральный минор) от дорийского с натуральной шестой (6).',
    sound:
      'Естественное минорное, меланхоличное и универсальное звучание; основа натурального минора и параллельного минора мажорных тональностей.',
    applications: [
      {
        id: 'aeolian-i-bVI-bVII',
        title: 'Классический минорный оборот',
        romanNumerals: 'i–bVI–bVII',
        chordsInC: 'Cm–Ab–Bb',
        description:
          'Минорная тоника с понижёнными VI и VII ступенями — один из самых распространённых минорных оборотов.',
      },
      {
        id: 'aeolian-i-iv-bVII',
        title: 'Минорная субдоминанта',
        romanNumerals: 'i–iv–bVII',
        chordsInC: 'Cm–Fm–Bb',
        description:
          'Минорная субдоминанта iv и мажорная bVII создают естественное минорное движение.',
      },
      {
        id: 'aeolian-i-bIII-bVII',
        title: 'Через bIII и bVII',
        romanNumerals: 'i–bIII–bVII',
        chordsInC: 'Cm–Eb–Bb',
        description:
          'Параллельный мажор bIII (Eb) и мажорный аккорд bVII (Bb) смягчают минор, сохраняя эолийскую окраску.',
      },
    ],
  },
  {
    id: 'locrian',
    russianName: 'Локрийский',
    englishName: 'Locrian',
    characteristicDegree: 'b5',
    characteristicDegreeDescription:
      'Пониженная пятая ступень (b5) делает тоническое трезвучие уменьшённым и отличает локрийский от фригийского.',
    sound:
      'Неустойчивое, напряжённое, тёмное звучание; тоника воспринимается как уменьшённый аккорд, поэтому лад чаще используют фрагментарно поверх уменьшённых и полууменьшенных аккордов.',
    applications: [
      {
        id: 'locrian-i-bII',
        title: 'Уменьшённая тоника и bII',
        romanNumerals: 'i°–bII',
        chordsInC: 'Cdim–Db',
        description:
          'Уменьшённая тоника и мажорная bII: b5 (Gb) и b2 (Db) создают напряжённое тяготение.',
      },
      {
        id: 'locrian-i-iv',
        title: 'Переход в минорную iv',
        romanNumerals: 'i°–iv',
        chordsInC: 'Cdim–Fm',
        description:
          'Минорная субдоминанта iv устойчиво вписывается в локрийский лад и смягчает уменьшённую тонику.',
      },
      {
        id: 'locrian-i-bV',
        title: 'Мажорная bV',
        romanNumerals: 'i°–bV',
        chordsInC: 'Cdim–Gb',
        description:
          'Мажорный аккорд bV содержит пониженную пятую (Gb) и усиливает тритоновое напряжение лада.',
      },
    ],
  },
  {
    id: 'majorPentatonic',
    russianName: 'Мажорная пентатоника',
    englishName: 'Major pentatonic',
    characteristicDegree: '3',
    characteristicDegreeDescription:
      'Большая терция (3) при отсутствии IV и VII ступеней даёт яркое мажорное звучание без полутоновых конфликтов.',
    sound:
      'Открытое, светлое и очень устойчивое мажорное звучание; пять нот легко поются и хорошо ложатся на мажорные аккорды.',
    applications: [
      {
        id: 'majorPentatonic-I-IV-V',
        title: 'Над главными ступенями',
        romanNumerals: 'I–IV–V',
        chordsInC: 'C–F–G',
        description:
          'Мажорная пентатоника удобна для мелодий и соло поверх I, IV и V: почти каждая нота звучит устойчиво.',
      },
      {
        id: 'majorPentatonic-I-V-vi-IV',
        title: 'Над круговым оборотом',
        romanNumerals: 'I–V–vi–IV',
        chordsInC: 'C–G–Am–F',
        description:
          'Пентатоника хорошо сочетается с популярным оборотом и помогает импровизировать без лишних нот.',
      },
      {
        id: 'majorPentatonic-I-vi-IV-V',
        title: 'Плавный оборот',
        romanNumerals: 'I–vi–IV–V',
        chordsInC: 'C–Am–F–G',
        description:
          'Подходит для вокальных и гитарных мелодий: параллельный минор Am добавляет контраст перед возвратом к G.',
      },
    ],
  },
  {
    id: 'minorPentatonic',
    russianName: 'Минорная пентатоника',
    englishName: 'Minor pentatonic',
    characteristicDegree: 'b3',
    characteristicDegreeDescription:
      'Малая терция (b3) при отсутствии II и VI ступеней даёт характерное минорное звучание с блюзовым оттенком.',
    sound:
      'Плотное минорное звучание, привычное в блюзе, роке и импровизации; пять нот удобно использовать в боксах на грифе.',
    applications: [
      {
        id: 'minorPentatonic-i-iv-v',
        title: 'Минорный блюзовый каркас',
        romanNumerals: 'i–iv–v',
        chordsInC: 'Cm–Fm–Gm',
        description:
          'Минорная пентатоника естественно звучит поверх минорных аккордов i, iv и v; основа для блюзовых фраз.',
      },
      {
        id: 'minorPentatonic-i-bVII-iv',
        title: 'Оборот с bVII',
        romanNumerals: 'i–bVII–iv',
        chordsInC: 'Cm–Bb–Fm',
        description:
          'Мажорная bVII добавляет контраст минору, а пентатоника сохраняет цельную минорную окраску.',
      },
      {
        id: 'minorPentatonic-i-iv-i',
        title: 'Возврат к тонике',
        romanNumerals: 'i–iv–i',
        chordsInC: 'Cm–Fm–Cm',
        description:
          'Простой блюзовый оборот для тренировки фраз и боксов минорной пентатоники на грифе.',
      },
    ],
  },
];
