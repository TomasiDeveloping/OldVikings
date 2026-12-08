import { Component, inject, OnInit } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';

interface OpenDays {
  day1: boolean;
  day2: boolean;
  day3: boolean;
  day4: boolean;
  day5: boolean;
  day6: boolean;
  [key: string]: boolean;
}

@Component({
  selector: 'app-vs-duel',
  imports: [TranslatePipe],
  templateUrl: './vs-duel.html',
  styleUrl: './vs-duel.scss',
})
export class VsDuel implements OnInit {

  private route: ActivatedRoute = inject(ActivatedRoute);

  openDays: OpenDays = {
    day1: false,
    day2: false,
    day3: false,
    day4: false,
    day5: false,
    day6: false,
  };

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const targetDay = params['openDay'];
      if (targetDay && this.openDays.hasOwnProperty(targetDay)) {
        Object.keys(this.openDays).forEach(d => {
          this.openDays[d] = false;
        });

        this.openDays[targetDay] = true;

        // Zum ANFANG des Akkordeons scrollen
        setTimeout(() => {
          const element = document.getElementById(targetDay);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100);
      }
    });
  }

  toggleDay(day: string) {
    const currentState = this.openDays[day];

    Object.keys(this.openDays).forEach(d => {
      this.openDays[d] = false;
    });

    this.openDays[day] = !currentState;

    // Wenn das Akkordeon GEÖFFNET wird, direkt zum oberen Rand scrollen
    if (this.openDays[day]) {
      setTimeout(() => {
        const element = document.getElementById(day);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  }
}
