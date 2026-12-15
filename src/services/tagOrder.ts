import { TagConfig } from '../types';

/**
 * Display order of the tag buttons (#43).
 *
 * The order is the order of the tags array; ids never change. `tag_id` is
 * part of the export contract and keeps matches comparable, so tag 4 stays
 * tag 4 wherever it is shown.
 */

/**
 * Moves the tag with this id one place up (-1) or down (+1). Returns the same
 * array when the move is not possible, so callers can skip a store update.
 */
export function moveTag(
  tags: TagConfig[],
  id: number,
  offset: -1 | 1
): TagConfig[] {
  const from = tags.findIndex((t) => t.id === id);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= tags.length) return tags;
  const next = [...tags];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

/** The tags in id order, for outputs where the display order is not data. */
export function byId(tags: TagConfig[]): TagConfig[] {
  return [...tags].sort((a, b) => a.id - b.id);
}
