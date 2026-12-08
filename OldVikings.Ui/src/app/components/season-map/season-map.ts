import { Component, HostListener, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

export interface SeasonMapCard {
  id: 'start' | 'target';
  badgeKey: string;
  titleKey: string;
  descriptionKey: string;
  imageUrl: string;
  buttonKey: string;
}

@Component({
  selector: 'app-season-map',
  imports: [TranslatePipe],
  templateUrl: './season-map.html',
  styleUrl: './season-map.scss',
})
export class SeasonMap {
  isSeasonActive = signal<boolean>(true);
  selectedCard = signal<SeasonMapCard | null>(null);

  mapCards = signal<SeasonMapCard[]>([
    {
      id: 'start',
      badgeKey: 'SeasonMap.StartCard.Badge',
      titleKey: 'SeasonMap.StartCard.Title',
      descriptionKey: 'SeasonMap.StartCard.Description',
      imageUrl: '/images/season7StartMap.webp',
      buttonKey: 'SeasonMap.ViewFullMap',
    },
    {
      id: 'target',
      badgeKey: 'SeasonMap.TargetCard.Badge',
      titleKey: 'SeasonMap.TargetCard.Title',
      descriptionKey: 'SeasonMap.TargetCard.Description',
      imageUrl: '/images/season7EndMap.webp',
      buttonKey: 'SeasonMap.ViewFullMap',
    },
  ]);

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closePreview();
  }

  openPreview(card: SeasonMapCard): void {
    this.selectedCard.set(card);
  }

  closePreview(): void {
    this.selectedCard.set(null);
  }
}
