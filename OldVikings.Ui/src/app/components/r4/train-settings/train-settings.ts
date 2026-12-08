import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TrainPlayerModel } from '../../../models/trainPlayer.model';
import { TrainVipModel } from '../../../models/trainVip.model';
import { TrainConductorModel } from '../../../models/trainConductor.model';
import { TrainConductor } from './train-conductor/train-conductor';
import { TrainVip } from './train-vip/train-vip';
import { TrainPlayer } from './train-player/train-player';
import { TrainService } from '../../../services/train';
import { rxResource } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { NotificationService } from '../../../services/notification';
import { TrainScheduleImage } from './train-schedule-image/train-schedule-image';

@Component({
  selector: 'app-train-settings',
  imports: [FormsModule, TrainConductor, TrainVip, TrainPlayer, TrainScheduleImage],
  templateUrl: './train-settings.html',
  styleUrl: './train-settings.scss',
})
export class TrainSettings {
  private trainService = inject(TrainService);
  private notificationService = inject(NotificationService);

  activeTab = signal<'conductors' | 'vips' | 'players' | 'schedule-image'>('conductors');

  conductorsResource = rxResource({
    stream: () =>
      this.trainService.getConductors().pipe(
        catchError((err) => {
          console.error('Conductors API error:', err);
          this.notificationService.show('Failed to load conductors from server.', 'error', 5000);
          return of([]);
        }),
      ),
  });

  vipsResource = rxResource({
    stream: () =>
      this.trainService.getVips().pipe(
        catchError((err) => {
          console.error('VIPs API error:', err);
          this.notificationService.show('Failed to load VIP guests from server.', 'error', 5000);
          return of([]);
        }),
      ),
  });

  playersResource = rxResource({
    stream: () =>
      this.trainService.getPlayers().pipe(
        catchError((err) => {
          console.error('Players API error:', err);
          this.notificationService.show('Failed to load players from server.', 'error', 5000);
          return of([]);
        }),
      ),
  });

  conductors = computed<TrainConductorModel[]>(
    () => (this.conductorsResource.value() as TrainConductorModel[]) ?? [],
  );
  vips = computed<TrainVipModel[]>(() => (this.vipsResource.value() as TrainVipModel[]) ?? []);
  players = computed<TrainPlayerModel[]>(
    () => (this.playersResource.value() as TrainPlayerModel[]) ?? [],
  );

  isLoading = computed(
    () =>
      this.conductorsResource.isLoading() ||
      this.vipsResource.isLoading() ||
      this.playersResource.isLoading(),
  );

  hasLoadError = computed(
    () =>
      this.conductorsResource.error() !== undefined ||
      this.vipsResource.error() !== undefined ||
      this.playersResource.error() !== undefined,
  );

  retryLoading() {
    this.conductorsResource.reload();
    this.vipsResource.reload();
    this.playersResource.reload();
  }

  setTab(tab: 'conductors' | 'vips' | 'players' | 'schedule-image') {
    this.activeTab.set(tab);
  }

  // --- CONDUCTOR HANDLER ---
  handleConductorUpdated(updatedConductor: TrainConductorModel) {
    this.trainService.updateConductor(updatedConductor.playerId, updatedConductor).subscribe({
      next: () => {
        this.conductorsResource.reload();
        this.notificationService.show('Conductor successfully updated', 'success');
      },
      error: (err) => {
        console.error('Update failed, keeping old state', err);
        this.notificationService.show('Failed to update conductor', 'error');
      },
    });
  }

  // --- VIP HANDLER ---
  handleVipUpdated(updatedVip: TrainVipModel) {
    this.trainService.updateVip(updatedVip.playerId, updatedVip).subscribe({
      next: () => {
        this.vipsResource.reload();
        this.notificationService.show('VIP guest successfully updated', 'success');
      },
      error: (err) => {
        console.error('VIP update failed', err);
        this.notificationService.show('Failed to update VIP guest', 'error');
      },
    });
  }

  // --- PLAYER HANDLERS ---
  handlePlayerAdded(name: string) {
    this.trainService.createPlayer(name).subscribe({
      next: () => {
        this.playersResource.reload();
        this.notificationService.show(`Player "${name}" successfully added`, 'success');
      },
      error: (err) => {
        console.error('Player add failed', err);
        this.notificationService.show('Failed to add player', 'error');
      },
    });
  }

  handlePlayerDeleted(id: string) {
    this.trainService.deletePlayer(id).subscribe({
      next: () => {
        this.playersResource.reload();
        this.notificationService.show('Player successfully deleted', 'info');
      },
      error: (err) => {
        console.error('Player delete failed', err);
        this.notificationService.show('Failed to delete player', 'error');
      },
    });
  }

  handlePlayerUpdated(updatedPlayer: TrainPlayerModel) {
    this.trainService.updatePlayer(updatedPlayer.id, updatedPlayer).subscribe({
      next: () => {
        this.playersResource.reload();
        this.notificationService.show('Player details successfully updated', 'success');
      },
      error: (err) => {
        console.error('Player update failed', err);
        this.notificationService.show('Failed to update player', 'error');
      },
    });
  }
}
