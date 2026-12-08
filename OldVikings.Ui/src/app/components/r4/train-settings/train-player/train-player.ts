import { Component, computed, input, output, signal } from '@angular/core';
import { TrainPlayerModel } from '../../../../models/trainPlayer.model';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-train-player',
  imports: [NgClass, FormsModule],
  templateUrl: './train-player.html',
  styleUrl: './train-player.scss',
})
export class TrainPlayer {
  players = input.required<TrainPlayerModel[]>();

  // Events an das Parent
  playerAdded = output<string>();         // Übergibt nur den Namen
  playerDeleted = output<string>();       // Übergibt die Spieler-ID
  playerUpdated = output<TrainPlayerModel>(); // Übergibt das komplette Player-Objekt

  searchQuery = signal<string>('');
  selectedFilter = signal<'all' | 'registered' | 'unregistered' | 'approved' | 'unapproved'>('all');

  // Dialog States
  isAddDialogOpen = signal<boolean>(false);
  newPlayerNameInput = signal<string>('');

  isEditDialogOpen = signal<boolean>(false);
  activePlayer = signal<TrainPlayerModel | null>(null);

  isDeleteDialogOpen = signal<boolean>(false);
  playerToDelete = signal<TrainPlayerModel | null>(null);

  totalCount = computed(() => this.players().length);
  registeredCount = computed(() => this.players().filter(p => p.registered).length);
  approvedCount = computed(() => this.players().filter(p => p.approved).length);
  openCount = computed(() => this.totalCount() - this.registeredCount());

  filteredPlayers = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const filter = this.selectedFilter();
    let list = this.players();

    if (query) {
      list = list.filter(p => p.displayName.toLowerCase().includes(query));
    }

    switch (filter) {
      case 'registered':
        return list.filter(p => p.registered);
      case 'unregistered':
        return list.filter(p => !p.registered);
      case 'approved':
        return list.filter(p => p.approved);
      case 'unapproved':
        return list.filter(p => !p.approved);
      default:
        return list;
    }
  });

  // --- ADD DIALOG LOGIK ---
  openAddDialog() {
    this.newPlayerNameInput.set('');
    this.isAddDialogOpen.set(true);
  }

  closeAddDialog() {
    this.isAddDialogOpen.set(false);
    this.newPlayerNameInput.set('');
  }

  confirmAddPlayer() {
    const name = this.newPlayerNameInput().trim();
    if (!name) return;

    this.playerAdded.emit(name);
    this.closeAddDialog();
  }

  // --- EDIT DIALOG LOGIK ---
  openEditDialog(player: TrainPlayerModel) {
    this.activePlayer.set({ ...player });
    this.isEditDialogOpen.set(true);
  }

  closeEditDialog() {
    this.isEditDialogOpen.set(false);
    this.activePlayer.set(null);
  }

  toggleDialogRegistered() {
    const current = this.activePlayer();
    if (!current) return;
    this.activePlayer.set({ ...current, registered: !current.registered });
  }

  toggleDialogApproved() {
    const current = this.activePlayer();
    if (!current) return;
    this.activePlayer.set({ ...current, approved: !current.approved });
  }

  savePlayerChanges() {
    const updated = this.activePlayer();
    if (!updated || !updated.displayName.trim()) return;

    this.playerUpdated.emit(updated);
    this.closeEditDialog();
  }

  // --- DELETE DIALOG LOGIK ---
  openDeleteDialog(player: TrainPlayerModel) {
    this.playerToDelete.set(player);
    this.isDeleteDialogOpen.set(true);
  }

  closeDeleteDialog() {
    this.playerToDelete.set(null);
    this.isDeleteDialogOpen.set(false);
  }

  confirmDelete() {
    const target = this.playerToDelete();
    if (!target) return;

    this.playerDeleted.emit(target.id);
    this.closeDeleteDialog();
  }
}
