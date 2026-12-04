import type { Item } from './gilded-rose';
import { BaseItemUpdater } from './base-item-updater';

export class BackstagePassUpdater extends BaseItemUpdater {
  private static readonly DOUBLE_INCREASE_THRESHOLD = 11;
  private static readonly TRIPLE_INCREASE_THRESHOLD = 6;

  protected updateQualityForTheDay(item: Item): void {
    this.increaseQuality(item);

    if (item.sellIn < BackstagePassUpdater.DOUBLE_INCREASE_THRESHOLD) {
      this.increaseQuality(item);
    }

    if (item.sellIn < BackstagePassUpdater.TRIPLE_INCREASE_THRESHOLD) {
      this.increaseQuality(item);
    }
  }

  protected updateQualityOnceExpired(item: Item): void {
    this.resetQuality(item);
  }
}
