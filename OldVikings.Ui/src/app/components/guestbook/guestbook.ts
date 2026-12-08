import { Component, inject, OnInit, ChangeDetectorRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { GreetingService } from '../../services/greeting';
import { GreetingModel } from '../../models/greeting.model';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-guestbook',
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  templateUrl: './guestbook.html',
  styleUrl: './guestbook.scss',
})
export class GuestbookComponent implements OnInit {
  private fb = inject(FormBuilder);
  private greetingService = inject(GreetingService);

  public greetings = signal<GreetingModel[]>([]);
  public isLoading = signal<boolean>(true);
  public isSubmitting = false;
  public errorMessage = '';
  public successMessage = '';

  // Modal State
  public isModalOpen = signal<boolean>(false);

  // Paging States
  public currentPage = signal<number>(1);
  public pageSize = 10;

  public paginatedGreetings = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.greetings().slice(start, start + this.pageSize);
  });

  public totalPages = computed(() => Math.ceil(this.greetings().length / this.pageSize));

  public guestbookForm: FormGroup = this.fb.group({
    serverNumber: [null, [Validators.required, Validators.min(1), Validators.max(9999)]],
    allianceName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    playerName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30)]],
    comment: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500)]],
  });

  ngOnInit() {
    this.loadGreetings();
  }

  public openModal(): void {
    this.isModalOpen.set(true);
  }

  public closeModal(): void {
    this.isModalOpen.set(false);
    this.guestbookForm.reset();
    this.successMessage = '';
    this.errorMessage = '';
  }

  public loadGreetings(): void {
    this.isLoading.set(true);
    this.greetingService.getGreetings().subscribe({
      next: (data: any) => {
        const entries = Array.isArray(data) ? data : data.greetings || data.data || [];
        this.greetings.set(entries);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage = 'Fehler beim Laden des Gästebuchs.';
        this.isLoading.set(false);
      },
    });
  }

  public onSubmit(): void {
    if (this.guestbookForm.invalid) {
      this.guestbookForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const newEntry = this.guestbookForm.value;

    this.greetingService.createGreeting(newEntry).subscribe({
      next: (created) => {
        this.greetings.update((current) => [created, ...current]);
        this.isSubmitting = false;
        this.successMessage = 'Dein Eintrag wurde erfolgreich hinzugefügt!';

        // Modal nach kurzer Zeit automatisch schließen
        setTimeout(() => {
          this.closeModal();
        }, 2000);
      },
      error: () => {
        this.errorMessage = 'Fehler beim Absenden.';
        this.isSubmitting = false;
      },
    });
  }

  public changePage(page: number): void {
    this.currentPage.set(page);
  }
}
