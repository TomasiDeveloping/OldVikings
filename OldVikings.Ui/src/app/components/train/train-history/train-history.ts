import { Component, inject, OnInit, signal } from '@angular/core';
import { TrainService } from '../../../services/train';
import { NotificationService } from '../../../services/notification';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { WeeklyScheduleModel } from '../../../models/weeklySchedule.model';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-train-history',
  imports: [TranslatePipe, DatePipe, RouterLink],
  templateUrl: './train-history.html',
  styleUrl: './train-history.scss',
})
export class TrainHistory implements OnInit {
  private readonly _trainService = inject(TrainService);
  private readonly _notification = inject(NotificationService);
  private readonly _translate = inject(TranslateService);

  // Signals
  years = signal<number[]>([]);
  selectedYear = signal<number>(new Date().getFullYear());
  weeks = signal<WeeklyScheduleModel[]>([]);
  page = signal<number>(1);
  pageSize = 10;
  hasMore = signal<boolean>(true);
  isLoading = signal<boolean>(false);
  searchPlayer = signal<string>('');
  openWeeks = signal<Set<string>>(new Set());

  searchPlayerChanged = new Subject<string>();

  ngOnInit() {
    const currentYear = new Date().getFullYear();
    this.years.set(Array.from({ length: 3 }, (_, i) => currentYear - i));
    this.selectedYear.set(currentYear);

    this.loadWeeks(true);

    this.searchPlayerChanged.pipe(debounceTime(700), distinctUntilChanged()).subscribe((value) => {
      if ((value?.length ?? 0) < 2 && value.length !== 0) return;
      this.loadWeeks(true);
    });
  }

  onSearchChange(value: string) {
    this.searchPlayer.set(value);
    this.searchPlayerChanged.next(value);
  }

  onYearChange(year: number) {
    this.selectedYear.set(Number(year));
    this.loadWeeks(true);
  }

  loadMore() {
    if (!this.hasMore() || this.isLoading()) return;
    this.loadWeeks(false);
  }

  loadWeeks(reset: boolean = false) {
    if (this.isLoading()) return;

    if (reset) {
      this.weeks.set([]);
      this.page.set(1);
      this.hasMore.set(true);
      this.openWeeks.set(new Set());
    }

    this.isLoading.set(true);

    this._trainService
      .getWeeks(this.page(), this.pageSize, this.searchPlayer(), this.selectedYear())
      .subscribe({
        next: (data) => {
          if (data.length < this.pageSize) {
            this.hasMore.set(false);
          }

          this.weeks.set([...this.weeks(), ...data]);

          if (this.searchPlayer()?.trim()) {
            const currentOpenWeeks = new Set(this.openWeeks());

            data.forEach((week) => {
              const found =
                week.days?.some(
                  (day) =>
                    (day.leaderPlayer ?? '')
                      .toLowerCase()
                      .includes(this.searchPlayer().toLowerCase()) ||
                    (day.vipPlayer ?? '').toLowerCase().includes(this.searchPlayer().toLowerCase()),
                ) ?? false;

              if (found && week.id) {
                currentOpenWeeks.add(week.id);
                this.openWeeks.set(currentOpenWeeks);

                setTimeout(() => {
                  const element = document.getElementById('week-' + week.id);
                  element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 150);
              }
            });
          }

          this.page.update((p) => p + 1);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error(err);
          this.isLoading.set(false);
          this._notification.show(
            this._translate.instant('Train.Toaster.History.Error.Description'),
            'error',
          );
        },
      });
  }

  isHighlighted(playerName?: string | null): boolean {
    const search = this.searchPlayer();
    if (!search || !playerName) return false;
    return playerName.toLowerCase().includes(search.toLowerCase());
  }

  isWeekOpen(weekId?: string): boolean {
    if (!weekId) return false;
    return this.openWeeks().has(weekId);
  }
}
