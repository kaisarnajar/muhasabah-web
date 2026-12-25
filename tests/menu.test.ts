import { describe, expect, it } from 'vitest';
import { MENU, findPage } from '@/components/layout/menu';

describe('findPage', () => {
  it('finds the group and page of every link', () => {
    for (const group of MENU) {
      for (const page of group.pages) expect(findPage(page.href)).toEqual({ group, page });
    }
  });

  it('keeps detail pages under their list', () => {
    expect(findPage('/debts/3')?.page.label).toBe('Ledger');
  });

  it('knows nothing about pages outside the menu', () => {
    expect(findPage('/profile')).toBeNull();
    expect(findPage('/religious-other')).toBeNull();
  });
});
