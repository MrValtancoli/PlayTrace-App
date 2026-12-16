export interface MatchConfig {
  competition: string;
  date: string; // YYYY-MM-DD
  venue: string;
  homeTeam: string;
  awayTeam: string;
  halfDuration: number; // minutes per half
}

/**
 * What pressing a tag does. A note tag records the event, then offers to
 * attach free text to it (#49). Boards saved before #49 have no kind: they
 * read as `normal`.
 */
export type TagKind = 'normal' | 'note';

export interface TagConfig {
  id: number; // 1-16
  name: string;
  color: string; // hex
  enabled: boolean;
  kind?: TagKind;
}

/** Which side an event is attributed to. Names live in MatchConfig. */
export type TeamSide = 'home' | 'away';

// Field names are snake_case to match the PlayTrace export spec 1:1
// (see Export-Format-Reference.md) so events serialize without mapping.
export interface EventRecord {
  tag_id: number;
  tag_name: string;
  /** null when the analyst did not attribute the event to a side (#32). */
  team: TeamSide | null;
  timestamp_absolute: string; // DD/MM/YY HH:MM:SS
  time_period: string; // "23:45 1T" | "45+2 1T"
  time_match: string; // "68:30 (2T)"
  time_continuous: string; // "71:30"
  /**
   * Free text typed after pressing a note tag (#49), null when none was
   * typed. Missing on events recorded before #49; exports write null.
   */
  note?: string | null;
}

/**
 * A half's real boundaries, as measured by the app. Unlike an event's
 * `timestamp_absolute`, `start_absolute` describes the match rather than a
 * tap, so with a late start (#14) it is the reconstructed kick-off.
 */
export interface PeriodRecord {
  period: 1 | 2;
  start_absolute: string; // DD/MM/YY HH:MM:SS
  duration: string; // MM:SS, measured
}

export type MatchPhase =
  | 'idle'
  | 'first_half'
  | 'half_time'
  | 'second_half'
  | 'ended';

export type Period = 1 | 2;

export type RootStackParamList = {
  Home: undefined;
  MatchSetup: undefined;
  TagConfig: undefined;
  Timer: undefined;
  Export: undefined;
};
