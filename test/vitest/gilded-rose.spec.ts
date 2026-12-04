import { describe, expect, it } from 'vitest';
import { GildedRose, Item } from '@/gilded-rose';

const AGED_BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE = 'Backstage passes to a TAFKAL80ETC concert';
const CONJURED = 'Conjured Mana Cake';
const NORMAL = '+5 Dexterity Vest';

function updateOnce(name: string, sellIn: number, quality: number): Item {
  const item = new Item(name, sellIn, quality);
  new GildedRose([item]).updateQuality();
  return item;
}

function expectState(item: Item, expectedSellIn: number, expectedQuality: number): void {
  expect(item.sellIn).toBe(expectedSellIn);
  expect(item.quality).toBe(expectedQuality);
}

describe('Gilded Rose', () => {
  it('loses one quality and one sellIn per day for a normal item', () => {
    expectState(updateOnce(NORMAL, 10, 20), 9, 19);
  });

  it('loses two quality once past the sell-by date for a normal item', () => {
    expectState(updateOnce(NORMAL, 0, 20), -1, 18);
  });

  it('keeps degrading twice as fast when already expired', () => {
    expectState(updateOnce(NORMAL, -5, 20), -6, 18);
  });

  it('never lets a normal item quality go negative', () => {
    expectState(updateOnce(NORMAL, 5, 0), 4, 0);
  });

  it('never lets an expired normal item quality go negative', () => {
    expectState(updateOnce(NORMAL, 0, 1), -1, 0);
    expectState(updateOnce(NORMAL, -1, 0), -2, 0);
  });

  it('gains one quality per day for Aged Brie', () => {
    expectState(updateOnce(AGED_BRIE, 5, 10), 4, 11);
  });

  it('gains two quality once past the sell-by date for Aged Brie', () => {
    expectState(updateOnce(AGED_BRIE, 0, 10), -1, 12);
  });

  it('never lets Aged Brie quality exceed fifty', () => {
    expectState(updateOnce(AGED_BRIE, 5, 50), 4, 50);
  });

  it('never lets expired Aged Brie quality exceed fifty', () => {
    expectState(updateOnce(AGED_BRIE, 0, 49), -1, 50);
    expectState(updateOnce(AGED_BRIE, -1, 50), -2, 50);
  });

  it('never changes Sulfuras', () => {
    expectState(updateOnce(SULFURAS, 0, 80), 0, 80);
  });

  it('never changes Sulfuras even with a negative sellIn', () => {
    expectState(updateOnce(SULFURAS, -1, 80), -1, 80);
  });

  it('gains one quality for a backstage pass with more than ten days left', () => {
    expectState(updateOnce(BACKSTAGE, 15, 20), 14, 21);
    expectState(updateOnce(BACKSTAGE, 11, 20), 10, 21);
  });

  it('gains two quality for a backstage pass with ten days or less', () => {
    expectState(updateOnce(BACKSTAGE, 10, 20), 9, 22);
    expectState(updateOnce(BACKSTAGE, 6, 20), 5, 22);
  });

  it('gains three quality for a backstage pass with five days or less', () => {
    expectState(updateOnce(BACKSTAGE, 5, 20), 4, 23);
    expectState(updateOnce(BACKSTAGE, 1, 20), 0, 23);
  });

  it('drops to zero after the concert', () => {
    expectState(updateOnce(BACKSTAGE, 0, 20), -1, 0);
    expectState(updateOnce(BACKSTAGE, -1, 20), -2, 0);
  });

  it('never lets a backstage pass quality exceed fifty', () => {
    expectState(updateOnce(BACKSTAGE, 15, 50), 14, 50);
    expectState(updateOnce(BACKSTAGE, 10, 49), 9, 50);
    expectState(updateOnce(BACKSTAGE, 5, 48), 4, 50);
  });

  it('loses two quality per day for a conjured item', () => {
    expectState(updateOnce(CONJURED, 10, 20), 9, 18);
  });

  it('loses four quality once past the sell-by date for a conjured item', () => {
    expectState(updateOnce(CONJURED, 0, 20), -1, 16);
    expectState(updateOnce(CONJURED, -3, 20), -4, 16);
  });

  it('never lets a conjured item quality go negative', () => {
    expectState(updateOnce(CONJURED, 5, 1), 4, 0);
    expectState(updateOnce(CONJURED, 5, 0), 4, 0);
    expectState(updateOnce(CONJURED, 0, 3), -1, 0);
  });

  it('treats any item whose name starts with Conjured as conjured', () => {
    expectState(updateOnce('Conjured Elixir of the Mongoose', 5, 10), 4, 8);
  });

  it('updates each item of the inventory independently', () => {
    const items = [
      new Item(NORMAL, 10, 20),
      new Item(AGED_BRIE, 2, 0),
      new Item(SULFURAS, 0, 80),
    ];
    new GildedRose(items).updateQuality();

    expectState(items[0], 9, 19);
    expectState(items[1], 1, 1);
    expectState(items[2], 0, 80);
  });

  it('degrades a normal item over several days across the sell-by date', () => {
    const item = new Item(NORMAL, 2, 10);
    const app = new GildedRose([item]);

    app.updateQuality();
    app.updateQuality();
    expectState(item, 0, 8);

    app.updateQuality();
    expectState(item, -1, 6);
  });

  it('supports an empty inventory', () => {
    expect(() => new GildedRose([]).updateQuality()).not.toThrow();
  });

  it('rejects a null inventory', () => {
    expect(() => new GildedRose(null as never)).toThrow();
  });

  it('rejects a null item', () => {
    const app = new GildedRose([null as never]);
    expect(() => app.updateQuality()).toThrow();
  });

  it('rejects an item without a name', () => {
    const app = new GildedRose([new Item(null as never, 5, 10)]);
    expect(() => app.updateQuality()).toThrow();
  });
});
