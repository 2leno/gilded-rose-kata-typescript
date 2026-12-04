import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { GildedRose, Item } from '../app/gilded-rose';

const NAMES = [
  '+5 Dexterity Vest',
  'Aged Brie',
  'Sulfuras, Hand of Ragnaros',
  'Backstage passes to a TAFKAL80ETC concert',
];
const DAYS = 3;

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

const target = join(process.cwd(), 'test', 'fixtures', 'golden-master.txt');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, lines.join(''), 'utf8');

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
