import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayerService } from '../../services/player';
import { MvpPlayerModel } from '../../models/mvpPlayer.model';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-player-mvp',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './player-mvp.html',
  styleUrl: './player-mvp.scss',
})
export class PlayerMvp implements OnInit {
  private readonly playerService: PlayerService = inject(PlayerService);

  players = signal<MvpPlayerModel[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  searchTerm = signal<string>('');

  sortedPlayers = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const list = this.players();

    return list
      .filter(p => p.name.toLowerCase().includes(term))
      .sort((a, b) => b.mvpScore - a.mvpScore);
  });

  currentMvp = computed(() => {
    const list = this.sortedPlayers();
    return list.length > 0 ? list[0] : null;
  });

  remainingPlayers = computed(() => {
    const list = this.sortedPlayers();
    return list.length > 1 ? list.slice(1) : [];
  });

  ngOnInit() {
    this.loadMvpData();
  }

  loadMvpData() {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.playerService.getMvpPlayers('players').subscribe({
      next: (data) => {
        this.players.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load MVP players', err);
        this.errorMessage.set('Failed to load MVP leaderboard data.');
        this.isLoading.set(false);
      },
    });
  }
}
