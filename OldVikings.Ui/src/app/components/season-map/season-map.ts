import { Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

interface SeasonMapCard {
  titleKey: string;
  descriptionKey: string;
  imageUrl: string;
  badgeKey: string;
}

@Component({
  selector: 'app-season-map',
  imports: [TranslatePipe],
  templateUrl: './season-map.html',
  styleUrl: './season-map.scss',
})
export class SeasonMap {
  // Flag: Wenn true, wird angezeigt, dass aktuell keine Saison aktiv ist
  isSeasonActive = signal<boolean>(false);
  currentSeason = signal<number>(6);

  mapCards = signal<SeasonMapCard[]>([
    {
      titleKey: 'SeasonMap.StartCard.Title',
      descriptionKey: 'SeasonMap.StartCard.Description',
      imageUrl: 'assets/images/maps/season-start.jpg',
      badgeKey: 'SeasonMap.Badges.Start'
    },
    {
      titleKey: 'SeasonMap.TargetCard.Title',
      descriptionKey: 'SeasonMap.TargetCard.Description',
      imageUrl: 'assets/images/maps/season-target.jpg',
      badgeKey: 'SeasonMap.Badges.Target'
    }
  ]);
}
