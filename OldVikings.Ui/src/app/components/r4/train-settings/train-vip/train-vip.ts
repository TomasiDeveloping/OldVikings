import { Component, computed, input, output, signal } from '@angular/core';
import { TrainVipModel } from '../../../../models/trainVip.model';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-train-vip',
  imports: [NgClass, FormsModule],
  templateUrl: './train-vip.html',
  styleUrl: './train-vip.scss',
})
export class TrainVip {
  vips = input.required<TrainVipModel[]>();

  // Event für Updates an das Parent
  vipUpdated = output<TrainVipModel>();

  searchQuery = signal<string>('');
  selectedFilter = signal<'all' | 'pending' | 'blocked' | 'forcePick'>('all');

  // Dialog State
  isDialogOpen = signal<boolean>(false);
  activeVip = signal<TrainVipModel | null>(null);

  totalCount = computed(() => this.vips().length);
  drawnCount = computed(() => this.vips().filter(v => !v.isAvailable).length);
  progressPercent = computed(() => {
    const total = this.totalCount();
    if (total === 0) return 0;
    return Math.round((this.drawnCount() / total) * 100);
  });

  filteredVips = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const filter = this.selectedFilter();
    let list = this.vips();

    if (query) {
      list = list.filter(v => v.playerName.toLowerCase().includes(query));
    }

    switch (filter) {
      case 'pending':
        return list.filter(v => v.isAvailable);
      case 'blocked':
        return list.filter(v => v.blockNextCycle);
      case 'forcePick':
        return list.filter(v => v.forcePick);
      default:
        return list;
    }
  });

  // Dialog öffnen / schließen
  openEditDialog(vip: TrainVipModel) {
    this.activeVip.set({ ...vip });
    this.isDialogOpen.set(true);
  }

  closeEditDialog() {
    this.isDialogOpen.set(false);
    this.activeVip.set(null);
  }

  // Direkte Interaktionen im Dialog
  toggleDialogBlockNextCycle() {
    const current = this.activeVip();
    if (!current) return;
    this.activeVip.set({ ...current, blockNextCycle: !current.blockNextCycle });
  }

  toggleDialogForcePick() {
    const current = this.activeVip();
    // Nur erlauben, wenn isAvailable false ist (er wurde gezogen / verpasst)
    if (!current || current.isAvailable) return;
    this.activeVip.set({ ...current, forcePick: !current.forcePick });
  }

  saveVipChanges() {
    const updated = this.activeVip();
    if (!updated) return;

    this.vipUpdated.emit(updated);
    this.closeEditDialog();
  }
}
