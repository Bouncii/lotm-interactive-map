import type { VolumeId } from './types';

export interface VolumeInfo {
  id: VolumeId;
  title: string;
}

export const VOLUMES: VolumeInfo[] = [
  { id: 1, title: 'Clown' },
  { id: 2, title: 'Faceless' },
  { id: 3, title: 'Traveler' },
  { id: 4, title: 'Undying' },
  { id: 5, title: 'Red Priest' },
  { id: 6, title: 'Lightseeker' },
  { id: 7, title: 'The Hanged Man' },
  { id: 8, title: 'Fool' },
];

export const MAX_VOLUME: VolumeId = 8;

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

/** Numéro de volume en chiffres romains, ex. 4 → « IV ». */
export const toRoman = (v: VolumeId) => ROMAN[v - 1];
