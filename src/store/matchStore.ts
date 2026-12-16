import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { EventRecord, MatchPhase, Period, TagConfig, TeamSide } from '../types';
import {
  formatTimeContinuous,
  formatTimeMatch,
  formatTimePeriod,
  formatTimestampAbsolute,
} from '../services/timeFormat';
import { canUndo, removeEventAt } from '../services/eventEditing';
import { cleanNote } from '../services/notes';
import { startTimestampFor } from '../services/matchStart';
import {
  selectionAfterTagging,
  selectionAfterTap,
} from '../services/teamSelection';
import { useConfigStore } from './configStore';

interface MatchState {
  phase: MatchPhase;
  period: Period;
  isRunning: boolean;
  /** Epoch ms when the current period started. */
  startTimestamp: number | null;
  /** Total paused ms accumulated in the current period. */
  pausedAccum: number;
  /** Epoch ms when the current pause began (null if not paused). */
  pauseStartedAt: number | null;
  /** Seconds elapsed in the current period (updated by tick). */
  elapsed: number;
  injuryTime1: number; // minutes, declared at end of 1st half
  injuryTime2: number; // minutes, declared at end of match
  /**
   * Seconds actually played in the 1st half, captured when it ends. This is
   * the base for time_continuous in the 2nd half; the declared injury minutes
   * are reported in the export but never used to compute time. Null until the
   * 1st half ends, and on matches persisted before this field existed.
   */
  firstHalfElapsed: number | null;
  /** Epoch ms the 1st half started, kept for the export's period boundaries. */
  firstHalfStart: number | null;
  /** Epoch ms the 2nd half started. */
  secondHalfStart: number | null;
  /** Seconds actually played in the 2nd half, captured when the match ends. */
  secondHalfElapsed: number | null;
  /** Side the next tagged event is attributed to; null leaves it unattributed. */
  selectedTeam: TeamSide | null;
  /** When locked the selection survives tagging, for a spell of one team. */
  teamLocked: boolean;
  /**
   * Whether Undo may remove the last event. Set by tagging, cleared by using
   * it, by a deletion from the list and at the end of every half (#41).
   */
  undoAvailable: boolean;
  events: EventRecord[];

  /** @param elapsedSec how far the half already is, for a late start (#14). */
  startFirstHalf: (elapsedSec?: number) => void;
  /** @param elapsedSec how far the half already is, for a late start (#14). */
  startSecondHalf: (elapsedSec?: number) => void;
  pause: () => void;
  resume: () => void;
  endFirstHalf: (injuryMinutes: number) => void;
  endMatch: (injuryMinutes: number) => void;
  resetMatch: () => void;
  selectTeam: (side: TeamSide) => void;
  toggleTeamLock: () => void;
  /** Removes the event just tagged; returns it, or null if Undo was not allowed. */
  undoLastEvent: () => EventRecord | null;
  /** Removes the event at a position in the list. */
  deleteEvent: (index: number) => void;
  tick: () => void;
  /**
   * Records an event for the tag, with its four time references taken now.
   * Returns its position in the list, or null when nothing was recorded.
   */
  logEvent: (tag: TagConfig) => number | null;
  /** Attaches a note to a recorded event (#49); an empty note clears it. */
  setEventNote: (index: number, note: string) => void;
}

/** Elapsed seconds derived from wall-clock timestamps, robust to app restarts. */
function computeElapsed(s: {
  startTimestamp: number | null;
  pausedAccum: number;
  pauseStartedAt: number | null;
}): number {
  if (s.startTimestamp === null) return 0;
  const now = Date.now();
  const pausing = s.pauseStartedAt !== null ? now - s.pauseStartedAt : 0;
  return Math.max(
    0,
    Math.floor((now - s.startTimestamp - s.pausedAccum - pausing) / 1000)
  );
}

/**
 * The 2nd-half base for time_continuous. Falls back to the old nominal figure
 * for matches that were already in progress when firstHalfElapsed was added,
 * so an upgrade mid-match does not produce a wild jump.
 */
export function resolveFirstHalfSeconds(
  s: { firstHalfElapsed: number | null; injuryTime1: number },
  halfDurationMin: number
): number {
  return s.firstHalfElapsed ?? (halfDurationMin + s.injuryTime1) * 60;
}

export const useMatchStore = create<MatchState>()(
  persist(
    (set, get) => ({
      phase: 'idle',
      period: 1,
      isRunning: false,
      startTimestamp: null,
      pausedAccum: 0,
      pauseStartedAt: null,
      elapsed: 0,
      injuryTime1: 0,
      injuryTime2: 0,
      firstHalfElapsed: null,
      firstHalfStart: null,
      secondHalfStart: null,
      secondHalfElapsed: null,
      selectedTeam: null,
      teamLocked: false,
      undoAvailable: false,
      events: [],

      startFirstHalf: (elapsedSec = 0) => {
        const startedAt = startTimestampFor(elapsedSec, Date.now());
        set({
          phase: 'first_half',
          period: 1,
          isRunning: true,
          startTimestamp: startedAt,
          pausedAccum: 0,
          pauseStartedAt: null,
          elapsed: 0,
          injuryTime1: 0,
          injuryTime2: 0,
          firstHalfElapsed: null,
          firstHalfStart: startedAt,
          secondHalfStart: null,
          secondHalfElapsed: null,
          selectedTeam: null,
          undoAvailable: false,
          events: [],
        });
      },

      startSecondHalf: (elapsedSec = 0) => {
        const startedAt = startTimestampFor(elapsedSec, Date.now());
        set({
          phase: 'second_half',
          period: 2,
          isRunning: true,
          startTimestamp: startedAt,
          pausedAccum: 0,
          pauseStartedAt: null,
          elapsed: 0,
          secondHalfStart: startedAt,
          secondHalfElapsed: null,
          undoAvailable: false,
        });
      },

      pause: () => {
        const s = get();
        if (!s.isRunning) return;
        set({ isRunning: false, pauseStartedAt: Date.now() });
      },

      resume: () => {
        const s = get();
        if (s.isRunning || s.pauseStartedAt === null) return;
        set({
          isRunning: true,
          pausedAccum: s.pausedAccum + (Date.now() - s.pauseStartedAt),
          pauseStartedAt: null,
        });
      },

      endFirstHalf: (injuryMinutes) =>
        set({
          phase: 'half_time',
          isRunning: false,
          pauseStartedAt: null,
          injuryTime1: Math.max(0, injuryMinutes),
          // Captured before the clock is reset for the 2nd half.
          firstHalfElapsed: computeElapsed(get()),
          undoAvailable: false,
        }),

      endMatch: (injuryMinutes) =>
        set({
          phase: 'ended',
          isRunning: false,
          pauseStartedAt: null,
          injuryTime2: Math.max(0, injuryMinutes),
          // Captured so the 2nd half's real duration survives into the export.
          secondHalfElapsed: computeElapsed(get()),
          undoAvailable: false,
        }),

      resetMatch: () =>
        set({
          phase: 'idle',
          period: 1,
          isRunning: false,
          startTimestamp: null,
          pausedAccum: 0,
          pauseStartedAt: null,
          elapsed: 0,
          injuryTime1: 0,
          injuryTime2: 0,
          firstHalfElapsed: null,
          firstHalfStart: null,
          secondHalfStart: null,
          secondHalfElapsed: null,
          selectedTeam: null,
          undoAvailable: false,
          events: [],
        }),

      selectTeam: (side) =>
        set((s) => ({ selectedTeam: selectionAfterTap(s.selectedTeam, side) })),

      toggleTeamLock: () => set((s) => ({ teamLocked: !s.teamLocked })),

      undoLastEvent: () => {
        const s = get();
        const allowed = canUndo({
          phase: s.phase,
          undoAvailable: s.undoAvailable,
          eventCount: s.events.length,
        });
        if (!allowed) return null;
        const removed = s.events[s.events.length - 1]!;
        set({ events: s.events.slice(0, -1), undoAvailable: false });
        return removed;
      },

      deleteEvent: (index) =>
        set((s) => ({
          events: removeEventAt(s.events, index),
          // The last event may have changed: Undo must not reach a different one.
          undoAvailable: false,
        })),

      tick: () => set({ elapsed: computeElapsed(get()) }),

      logEvent: (tag) => {
        const s = get();
        if (s.phase !== 'first_half' && s.phase !== 'second_half') return null;

        const halfDuration =
          useConfigStore.getState().matchConfig.halfDuration;
        const elapsedSec = computeElapsed(s);
        const firstHalfSec = resolveFirstHalfSeconds(s, halfDuration);

        const event: EventRecord = {
          tag_id: tag.id,
          tag_name: tag.name,
          team: s.selectedTeam,
          timestamp_absolute: formatTimestampAbsolute(new Date()),
          time_period: formatTimePeriod(elapsedSec, s.period, halfDuration),
          time_match: formatTimeMatch(elapsedSec, s.period, halfDuration),
          time_continuous: formatTimeContinuous(
            elapsedSec,
            s.period,
            firstHalfSec
          ),
          note: null,
        };

        set({
          events: [...s.events, event],
          selectedTeam: selectionAfterTagging(s.selectedTeam, s.teamLocked),
          undoAvailable: true,
        });
        return s.events.length;
      },

      setEventNote: (index, note) =>
        set((s) => {
          if (index < 0 || index >= s.events.length) return {};
          const events = s.events.slice();
          events[index] = { ...events[index]!, note: cleanNote(note) };
          return { events };
        }),
    }),
    {
      name: 'playtrace-match',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
