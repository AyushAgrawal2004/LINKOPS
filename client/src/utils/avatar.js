import { createAvatar } from '@dicebear/core';
import {
  croodles,
  notionists,
  lorelei,
  openPeeps,
  miniavs,
  micah,
} from '@dicebear/collection';

export const AVATAR_COLLECTIONS = {
  croodles,
  notionists,
  lorelei,
  openPeeps,
  miniavs,
  micah,
};

export const AVATAR_STYLES = [
  { id: 'croodles', label: 'Croodles', tag: 'SKETCH' },
  { id: 'notionists', label: 'Notionists', tag: 'INK' },
  { id: 'lorelei', label: 'Lorelei', tag: 'LINE' },
  { id: 'openPeeps', label: 'Open Peeps', tag: 'DOODLE' },
  { id: 'miniavs', label: 'Miniavs', tag: 'PIXEL' },
  { id: 'micah', label: 'Micah', tag: 'MONO' },
];

export const generateDoodleAvatar = (style = 'croodles', seed = 'LinkOps') => {
  const collection = AVATAR_COLLECTIONS[style] || croodles;
  const safeSeed = (seed || 'LinkOps').trim() || 'LinkOps';

  return createAvatar(collection, {
    seed: safeSeed,
    backgroundColor: ['dbe0eb'],
    radius: 20,
  }).toDataUri();
};
