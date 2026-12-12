import { INTERVALS_LESSON } from './intervals';
import { SCALES_LESSON } from './scales';
import { TRIADS_LESSON } from './triads';
import { EXTENDED_LESSON } from './extended';
import { INVERSIONS_LESSON } from './inversions';
import { PROGRESSIONS_LESSON } from './progressions';
import { FOUNDATIONS_EXTRA_SUBMODULES } from './foundationsExtra';
import { RHYTHM_SUBMODULES } from './rhythm';
import { SCALES_EXTRA_SUBMODULES } from './scalesExtra';
import { HARMONY_EXTRA_SUBMODULES } from './harmonyExtra';
import { EAR_NOTATION_STRUCTURE_COMP_SUBMODULES } from './earNotationStructureComp';

export const CURRICULUM_LESSONS = [
  INTERVALS_LESSON,
  SCALES_LESSON,
  TRIADS_LESSON,
  EXTENDED_LESSON,
  INVERSIONS_LESSON,
  PROGRESSIONS_LESSON,
];

export const ALL_SUBMODULES = CURRICULUM_LESSONS.flatMap((lesson) => lesson.submodules);

export const ALL_INTERACTIVE_SUBMODULES = [
  ...ALL_SUBMODULES,
  ...FOUNDATIONS_EXTRA_SUBMODULES,
  ...RHYTHM_SUBMODULES,
  ...SCALES_EXTRA_SUBMODULES,
  ...HARMONY_EXTRA_SUBMODULES,
  ...EAR_NOTATION_STRUCTURE_COMP_SUBMODULES,
];

export const SUBMODULE_BY_ID = Object.fromEntries(
  ALL_INTERACTIVE_SUBMODULES.map((sub) => [sub.id, sub])
);

export const SUBMODULE_TITLE_MAP = Object.fromEntries(
  ALL_SUBMODULES.map((sub) => [sub.id, sub.title])
);

