# Gilded Rose

This is the Gilded Rose kata in TypeScript.

## Getting started

Install dependencies

```sh
npm install
```

## Run the unit tests from the Command-Line

The tests use [Vitest](https://vitest.dev/).

```sh
npm test
```

To run the tests in watch mode

```sh
npm run test:watch
```

To also collect coverage

```sh
npm run test:coverage
```

## Run the TextTest fixture from the Command-Line

_You may need to install `ts-node`_

```sh
npx ts-node test/golden-master-text-test.ts
```

Or with number of days as args:

```sh
npx ts-node test/golden-master-text-test.ts 10
```

## Regenerate the golden master

The golden master reference is `test/fixtures/golden-master.txt`. It describes the behaviour of the original code on
3,690 scenarios and must only be regenerated after an intended behaviour change:

```sh
npx ts-node scripts/generate-golden-master.ts
```

## Refactoring notes

`GildedRose.updateQuality()` was refactored step by step, protected by characterization tests and a golden master
(`test/vitest/golden-master.spec.ts`), and the "Conjured" feature was added. `Item` is left untouched, as the kata
requires.

- `GildedRose` only delegates: for each item, `ItemUpdaterFactory` picks an `ItemUpdater` and applies it.
- `BaseItemUpdater` holds the shared daily template (update quality, decrease `sellIn`, adjust once expired) and the
  quality bounds (0 to 50). Subclasses only define how quality evolves.
- One updater per behavior: `DegradingItemUpdater` (normal and conjured items, with a rate of 1 or 2),
  `AgedBrieUpdater`, `BackstagePassUpdater` and `SulfurasUpdater`.
- Items whose name starts with `Conjured` degrade twice as fast.
- A new item type is added by writing an updater and registering it in `ItemUpdaterFactory`.
- A `null` inventory, a `null` item or an item without a name is rejected with an `Error`.

Updaters import `Item` with `import type` so the runtime module graph stays acyclic.
