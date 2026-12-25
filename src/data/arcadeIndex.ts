import { BLANK_BLITZ_CARDS } from './arcadeBlanks';
import { TRIGGER_SNIPER_CARDS } from './arcadeTriggers';
import { TRAP_DETECTOR_CARDS } from './arcadeTraps';
import { ArcadeCard } from '../types';

export { BLANK_BLITZ_CARDS } from './arcadeBlanks';
export { TRIGGER_SNIPER_CARDS } from './arcadeTriggers';
export { TRAP_DETECTOR_CARDS } from './arcadeTraps';

export const ALL_ARCADE_CARDS: ArcadeCard[] = [
  ...BLANK_BLITZ_CARDS,
  ...TRIGGER_SNIPER_CARDS,
  ...TRAP_DETECTOR_CARDS,
];
