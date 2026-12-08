import { Component, computed, ElementRef, HostListener, inject, OnInit, signal } from '@angular/core';
import { TrainService } from '../../services/train';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { TrainPlayerModel } from '../../models/trainPlayer.model';
import { WeeklyScheduleModel } from '../../models/weeklySchedule.model';
import { NotificationService } from '../../services/notification';
import { FormsModule } from '@angular/forms';
import { NextTrainWeek } from './next-train-week/next-train-week';
import { TrainWeekPlan } from './train-week-plan/train-week-plan';
import { RouterLink } from '@angular/router';
import { NgClass, SlicePipe } from '@angular/common';

@Component({
  selector: 'app-train',
  imports: [
    TranslatePipe,
    FormsModule,
    NextTrainWeek,
    TrainWeekPlan,
    RouterLink,
    NgClass,
    SlicePipe,
  ],
  templateUrl: './train.html',
  styleUrl: './train.scss',
})
export class Train implements OnInit {
// --- Signals ---
  open = signal<boolean>(false);
  query = signal<string>('');
  selectedPlayer = signal<TrainPlayerModel | null>(null);
  loadPlayerError = signal<boolean>(false);
  loadCurrentWeekError = signal<boolean>(false);
  players = signal<TrainPlayerModel[]>([]);
  weekPlan = signal<WeeklyScheduleModel | null>(null);

  // --- Services ---
  private readonly _trainService = inject(TrainService);
  private readonly _notification = inject(NotificationService);
  private readonly _translate = inject(TranslateService);

  // --- Computed Filter ---
  filteredPlayers = computed(() => {
    const q = this.query().toLowerCase().trim();
    const list = this.players();
    if (!q) return list;
    return list.filter((player) => player.displayName.toLowerCase().includes(q));
  });

  ngOnInit() {
    this.getPlayers();
    this.getCurrentWeek();
  }

  getPlayers() {
    this._trainService.getPlayers().subscribe({
      next: (response) => {
        this.players.set(response || []);
        this.loadPlayerError.set(false);
      },
      error: (error) => {
        this.players.set([]);
        console.error(error);
        this.loadPlayerError.set(true);
        this._notification.show(
          this._translate.instant('Train.Toaster.Player.Error.Description'),
          'error',
        );
      },
    });
  }

  getCurrentWeek() {
    this._trainService.getCurrentWeek().subscribe({
      next: (response) => {
        this.weekPlan.set(response || null);
        this.loadCurrentWeekError.set(false);
      },
      error: (error) => {
        this.weekPlan.set(null);
        console.error(error);
        this.loadCurrentWeekError.set(true);
        this._notification.show(
          this._translate.instant('Train.Toaster.WeekPlan.Error.Description'),
          'error',
        );
      },
    });
  }

  toggle(): void {
    this.open.update((v) => !v);
  }

  selectPlayer(player: TrainPlayerModel | null): void {
    this.selectedPlayer.set(player);
    this.open.set(false); // Dropdown schließen
    if (player) {
      this.query.set('');
    }
  }

  submitApplication(): void {
    const player = this.selectedPlayer();
    if (!player) return;

    if (player.registered) {
      this._notification.show(
        this._translate.instant('Train.SweetAlert.AlreadyRegister.Description', {
          name: player.displayName,
        }),
        'error',
      );
      this.selectedPlayer.set(null);
      return;
    }

    const userRegisteredPlayer = sessionStorage.getItem('playerName');
    if (userRegisteredPlayer && player.displayName !== userRegisteredPlayer) {
      this._notification.show(
        this._translate.instant('Train.SweetAlert.NoOthers.Description', {
          name: userRegisteredPlayer,
        }),
        'error',
      );
      this.selectedPlayer.set(null);
      return;
    }

    this._trainService.registerPlayer(player.id).subscribe({
      next: (response) => {
        if (response) {
          sessionStorage.setItem('playerName', player.displayName);
          this._notification.show(
            this._translate.instant('Train.SweetAlert.Register.Description', {
              name: player.displayName,
            }),
            'success',
          );
          this.selectedPlayer.set(null);
          this.getPlayers();
        }
      },
      error: (error) => {
        console.error(error);
        this._notification.show(
          this._translate.instant('Train.Toaster.Register.Error.Description'),
          'error',
        );
        this.selectedPlayer.set(null);
      },
    });
  }
}
