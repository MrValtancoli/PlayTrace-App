import { EventRecord, TagConfig } from '../types';

/** Longest note, in characters: a sentence or two, readable in a CSV cell. */
export const NOTE_MAX_LENGTH = 280;

export function isNoteTag(tag: Pick<TagConfig, 'kind'>): boolean {
  return tag.kind === 'note';
}

/** The note as stored: trimmed, within the limit, null when empty. */
export function cleanNote(text: string): string | null {
  const trimmed = Array.from(text.trim()).slice(0, NOTE_MAX_LENGTH).join('').trim();
  return trimmed === '' ? null : trimmed;
}

/** An event's note for export: events recorded before #49 have none. */
export function eventNote(event: EventRecord): string | null {
  return event.note ?? null;
}
