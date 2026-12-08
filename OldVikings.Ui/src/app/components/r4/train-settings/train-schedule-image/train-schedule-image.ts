import { Component, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs';
import { TrainService } from '../../../../services/train';

@Component({
  selector: 'app-train-schedule-image',
  imports: [],
  templateUrl: './train-schedule-image.html',
  styleUrl: './train-schedule-image.scss',
})
export class TrainScheduleImage {
  private readonly scheduleImageService = inject(TrainService);

  readonly fullHours: string[] = Array.from(
    { length: 24 },
    (_, h) => `${h.toString().padStart(2, '0')}:00`,
  );

  readonly start1Utc = signal<string>('');
  readonly start2Utc = signal<string>('');
  readonly isDownloading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  readonly canGenerate = computed(
    () =>
      this.start1Utc().trim().length > 0 &&
      this.start2Utc().trim().length > 0 &&
      !this.isDownloading(),
  );

  onStart1Change(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.start1Utc.set(target.value);
    this.errorMessage.set(null);
  }

  onStart2Change(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.start2Utc.set(target.value);
    this.errorMessage.set(null);
  }
  generateAndDownload(): void {
    if (!this.canGenerate()) return;

    const s1 = this.start1Utc();
    const s2 = this.start2Utc();

    this.isDownloading.set(true);
    this.errorMessage.set(null);

    this.scheduleImageService
      .downloadCurrentWeekScheduleImage(s1, s2)
      .pipe(finalize(() => this.isDownloading.set(false)))
      .subscribe({
        next: (blob) => {
          const objectUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = objectUrl;
          link.download = `old-vikings-schedule-${s1.replace(':', '')}-${s2.replace(':', '')}.png`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(objectUrl);
        },
        error: () => {
          this.errorMessage.set('Failed to generate or download the schedule image.');
        },
      });
  }
}
