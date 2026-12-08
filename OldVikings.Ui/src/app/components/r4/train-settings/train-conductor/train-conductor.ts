import { Component, computed, input, output, signal } from '@angular/core';
import { TrainConductorModel } from '../../../../models/trainConductor.model';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-train-conductor',
  imports: [NgClass, FormsModule],
  templateUrl: './train-conductor.html',
  styleUrl: './train-conductor.scss',
})
export class TrainConductor {
  conductors = input.required<TrainConductorModel[]>();

  // Event für Updates an das Parent
  conductorUpdated = output<TrainConductorModel>();

  searchQuery = signal<string>('');
  selectedFilter = signal<'all' | 'pending' | 'blocked' | 'forcePick'>('all');

  // Dialog State
  isDialogOpen = signal<boolean>(false);
  activeConductor = signal<TrainConductorModel | null>(null);

  totalCount = computed(() => this.conductors().length);
  drawnCount = computed(() => this.conductors().filter(c => !c.isAvailable).length);
  progressPercent = computed(() => {
    const total = this.totalCount();
    if (total === 0) return 0;
    return Math.round((this.drawnCount() / total) * 100);
  });

  filteredConductors = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const filter = this.selectedFilter();
    let list = this.conductors();

    if (query) {
      list = list.filter(c => c.playerName.toLowerCase().includes(query));
    }

    switch (filter) {
      case 'pending':
        return list.filter(c => c.isAvailable);
      case 'blocked':
        return list.filter(c => c.blockNextCycle);
      case 'forcePick':
        return list.filter(c => c.forcePick);
      default:
        return list;
    }
  });

  // Dialog öffnen / schließen
  openEditDialog(conductor: TrainConductorModel) {
    // Klonen, damit Änderungen erst beim Speichern/Ändern greifen
    this.activeConductor.set({ ...conductor });
    this.isDialogOpen.set(true);
  }

  closeEditDialog() {
    this.isDialogOpen.set(false);
    this.activeConductor.set(null);
  }

  // Direkte Interaktionen im Dialog
  toggleDialogBlockNextCycle() {
    const current = this.activeConductor();
    if (!current) return;
    this.activeConductor.set({ ...current, blockNextCycle: !current.blockNextCycle });
  }

  toggleDialogForcePick() {
    const current = this.activeConductor();
    // Nur erlauben, wenn isAvailable false ist (er wurde gezogen / verpasst)
    if (!current || current.isAvailable) return;
    this.activeConductor.set({ ...current, forcePick: !current.forcePick });
  }

  saveConductorChanges() {
    const updated = this.activeConductor();
    if (!updated) return;

    // An Parent emittieren
    this.conductorUpdated.emit(updated);
    this.closeEditDialog();
  }
}
