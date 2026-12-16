import Ajv2020 from 'ajv/dist/2020';
import { defaultTags } from '../../constants/defaultTags';
import { EventRecord, MatchConfig, TagConfig } from '../../types';
import { buildCSV, buildJSON, ExportInput } from '../exportService';
import { NOTE_MAX_LENGTH, cleanNote, eventNote, isNoteTag } from '../notes';
import { buildTagSet, parseTagSet } from '../tagSet';
import { buildXML } from '../xmlExport';
import { buildZclClips } from '../zclClips';
import schema from './fixtures/zcl-clips-1.schema.json';

// Note tags (#49): the note is free text, so every export must carry it
// intact, whatever it contains.

const matchConfig: MatchConfig = {
  competition: 'Promozione',
  date: '2026-12-16',
  venue: 'Stadio Comunale',
  homeTeam: 'Riverside FC',
  awayTeam: 'Northgate United',
  halfDuration: 45,
};

const tags: TagConfig[] = [
  { id: 1, name: 'Goal', color: '#00FF00', enabled: true, kind: 'normal' },
  { id: 2, name: 'Note', color: '#FFD700', enabled: true, kind: 'note' },
];

const event = (
  time: string,
  note: string | null | undefined,
  tag: TagConfig = tags[1]!
): EventRecord => {
  const e: EventRecord = {
    tag_id: tag.id,
    tag_name: tag.name,
    team: null,
    timestamp_absolute: '16/12/26 15:10:00',
    time_period: `${time} 1T`,
    time_match: `${time} (1T)`,
    time_continuous: time,
  };
  if (note !== undefined) e.note = note;
  return e;
};

const NOTE = 'Pressing high, "4-4-2" shape,\nback four too deep';

const input = (events: EventRecord[]): ExportInput => ({
  matchConfig,
  tags,
  injuryTime1: 0,
  injuryTime2: 0,
  periods: [{ period: 1, start_absolute: '16/12/26 15:00:00', duration: '46:00' }],
  firstHalfElapsed: 46 * 60,
  secondHalfElapsed: null,
  events,
});

describe('cleanNote', () => {
  it('trims and keeps the text', () => {
    expect(cleanNote('  Good press  ')).toBe('Good press');
  });

  it('stores an empty note as null', () => {
    expect(cleanNote('')).toBeNull();
    expect(cleanNote('   \n ')).toBeNull();
  });

  it('cuts at the limit, counting accented letters and emoji once', () => {
    expect(cleanNote('é'.repeat(NOTE_MAX_LENGTH + 10))).toBe('é'.repeat(NOTE_MAX_LENGTH));
    expect(Array.from(cleanNote('⚽'.repeat(300))!)).toHaveLength(NOTE_MAX_LENGTH);
  });
});

describe('isNoteTag and eventNote', () => {
  it('reads a tag without a kind as normal', () => {
    expect(isNoteTag({})).toBe(false);
    expect(isNoteTag({ kind: 'normal' })).toBe(false);
    expect(isNoteTag({ kind: 'note' })).toBe(true);
  });

  it('gives null for events recorded before note tags', () => {
    expect(eventNote(event('10:00', undefined))).toBeNull();
  });
});

describe('notes in JSON', () => {
  it('writes note on every event, null when there is none', () => {
    const root = JSON.parse(
      buildJSON(input([event('10:00', NOTE), event('11:00', null), event('12:00', undefined)]))
    );
    expect(root.events.map((e: EventRecord) => e.note)).toEqual([NOTE, null, null]);
    expect(root.metadata.schema_version).toBe(3);
  });

  it('lists the kind of each tag', () => {
    const root = JSON.parse(buildJSON(input([])));
    expect(root.configuration.tags.map((t: TagConfig) => t.kind)).toEqual(['normal', 'note']);
  });
});

describe('notes in CSV', () => {
  const csv = buildCSV(input([event('10:00', NOTE), event('11:00', '=1+1'), event('12:00', null)]));
  const header = csv.split('\n')[0]!.split(',');
  const noteColumn = header.indexOf('note');

  it('places note right after time_continuous', () => {
    expect(noteColumn).toBe(header.indexOf('time_continuous') + 1);
  });

  it('quotes commas, quotes and line breaks (RFC 4180)', () => {
    expect(csv).toContain('"Pressing high, ""4-4-2"" shape,\nback four too deep"');
  });

  it('keeps a note starting like a formula as text', () => {
    expect(csv).toContain(",'=1+1,");
  });

  it('leaves the cell empty when there is no note', () => {
    const last = csv.split('\n').pop()!.split(',');
    expect(last[noteColumn]).toBe('');
  });
});

describe('notes in clip exports', () => {
  it('writes the note as free text in SportsCode XML, escaped', () => {
    const doc = buildXML(input([event('10:00', 'Wide <left> & "fast"'), event('11:00', null)]), {
      lead: 5,
      lag: 3,
    });
    expect(doc).toContain('<free_text>Wide &lt;left&gt; &amp; &quot;fast&quot;</free_text>');
    expect(doc.match(/<free_text>/g)).toHaveLength(1);
  });

  it('writes the note in the zcl-clips note field, valid against the schema', () => {
    const doc = JSON.parse(
      buildZclClips({ matchConfig, events: [event('10:00', NOTE), event('11:00', null)] }, { lead: 5, lag: 3 }, '1.4.0')
    );
    expect(doc.clips[0].note).toBe(NOTE);
    expect(doc.clips[1]).not.toHaveProperty('note');
    const validate = new Ajv2020({ strict: false }).compile(schema);
    expect(validate(doc)).toBe(true);
  });
});

describe('tag kind in tag set files', () => {
  it('round-trips a note tag', () => {
    const board = defaultTags('en').map((t, i) => (i === 3 ? { ...t, kind: 'note' as const } : t));
    const parsed = parseTagSet(buildTagSet(board));
    expect(parsed.ok && parsed.tags[3]!.kind).toBe('note');
  });

  it('reads files from before note tags as normal tags', () => {
    const file = JSON.parse(buildTagSet(defaultTags('en')));
    for (const t of file.tags) delete t.kind;
    const parsed = parseTagSet(JSON.stringify(file));
    expect(parsed.ok && parsed.tags.every((t) => t.kind === 'normal')).toBe(true);
  });

  it('rejects an unknown kind', () => {
    const file = JSON.parse(buildTagSet(defaultTags('en')));
    file.tags[0].kind = 'voice';
    expect(parseTagSet(JSON.stringify(file)).ok).toBe(false);
  });
});
