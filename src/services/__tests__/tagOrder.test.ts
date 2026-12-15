import { byId, moveTag } from '../tagOrder';
import { TagConfig } from '../../types';

const tag = (id: number): TagConfig => ({
  id,
  name: `Tag ${id}`,
  color: '#000000',
  enabled: true,
});
const board = [1, 2, 3, 4].map(tag);
const ids = (tags: TagConfig[]) => tags.map((t) => t.id);

describe('moveTag (#43)', () => {
  it('moves a tag up and down', () => {
    expect(ids(moveTag(board, 3, -1))).toEqual([1, 3, 2, 4]);
    expect(ids(moveTag(board, 1, 1))).toEqual([2, 1, 3, 4]);
  });

  it('never renumbers the tags', () => {
    const moved = moveTag(board, 4, -1);
    expect(moved.find((t) => t.name === 'Tag 4')?.id).toBe(4);
  });

  it('leaves the board unchanged at the edges or for an unknown id', () => {
    expect(moveTag(board, 1, -1)).toBe(board);
    expect(moveTag(board, 4, 1)).toBe(board);
    expect(moveTag(board, 99, 1)).toBe(board);
  });

  it('does not mutate the input', () => {
    moveTag(board, 2, 1);
    expect(ids(board)).toEqual([1, 2, 3, 4]);
  });
});

describe('byId', () => {
  it('restores id order without touching the input', () => {
    const shuffled = [3, 1, 4, 2].map(tag);
    expect(ids(byId(shuffled))).toEqual([1, 2, 3, 4]);
    expect(ids(shuffled)).toEqual([3, 1, 4, 2]);
  });
});
