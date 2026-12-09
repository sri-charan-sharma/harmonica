import { INTERVALS_LESSON } from './intervals';
import { SCALES_LESSON } from './scales';
import { TRIADS_LESSON } from './triads';
import { EXTENDED_LESSON } from './extended';
import { INVERSIONS_LESSON } from './inversions';
import { PROGRESSIONS_LESSON } from './progressions';

export const CURRICULUM_LESSONS = [
  INTERVALS_LESSON,
  SCALES_LESSON,
  TRIADS_LESSON,
  EXTENDED_LESSON,
  INVERSIONS_LESSON,
  PROGRESSIONS_LESSON,
];

export const ALL_SUBMODULES = CURRICULUM_LESSONS.flatMap((lesson) => lesson.submodules);

export const SUBMODULE_TITLE_MAP = Object.fromEntries(
  ALL_SUBMODULES.map((sub) => [sub.id, sub.title])
);

