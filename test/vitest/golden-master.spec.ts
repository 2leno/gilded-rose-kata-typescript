import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GildedRose, Item } from '@/gilded-rose';

const NAMES = [
  '+5 Dexterity Vest',
  'Aged Brie',
  'Sulfuras, Hand of Ragnaros',
  'Backstage passes to a TAFKAL80ETC concert',
];
const DAYS = 3;

function simulate(): string {
  const lines: string[] = [];

  for (const name of NAMES) {
    for (let sellIn = -2; sellIn <= 15; sellIn++) {
      for (let quality = 0; quality <= 50; quality++) {
        lines.push(simulateOne(name, sellIn, quality));
      }
    }
  }

  for (let sellIn = -2; sellIn <= 15; sellIn++) {
    lines.push(simulateOne('Sulfuras, Hand of Ragnaros', sellIn, 80));
  }

  return lines.join('');
}

function simulateOne(name: string, sellIn: number, quality: number): string {
  const item = new Item(name, sellIn, quality);
  const app = new GildedRose([item]);
  let line = `${item.name}, ${item.sellIn}, ${item.quality}`;

  for (let day = 1; day <= DAYS; day++) {
    app.updateQuality();
    line += ` -> ${item.sellIn},${item.quality}`;
  }

  return line + '\n';
}

describe('Golden master', () => {
  it('matches the reference generated from the original code', () => {
    const expected = readFileSync(
      join(process.cwd(), 'test', 'fixtures', 'golden-master.txt'),
      'utf8'
    );

    expect(simulate()).toBe(expected);
  });
});
