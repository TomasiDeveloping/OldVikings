import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FeedbackService } from '../../services/feedback-service';
import { Router } from '@angular/router';
import { NotificationService } from '../../services/notification';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { FeedbackModel } from '../../models/feedback.model';
import { FeedbackStatus, FeedbackStatusCode } from '../../helpers/feedbackStatus';
import { CreateFeedbackModel } from '../../models/createFeedback.model';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-feedback',
  imports: [TranslatePipe, ReactiveFormsModule, DatePipe],
  templateUrl: './feedback.html',
  styleUrl: './feedback.scss',
})
export class Feedback implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly _feedbackService = inject(FeedbackService);
  private readonly _router = inject(Router);
  private readonly _notification = inject(NotificationService);
  private readonly _translate = inject(TranslateService);

  // Signals für State Management
  items = signal<FeedbackModel[]>([]);
  loading = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);

  // Reactive Form
  form!: FormGroup;

  statuses: FeedbackStatus[] = [
    'New',
    'UnderReview',
    'Planned',
    'Implemented',
    'Rejected',
    'Archived',
  ];

  // Status Filter Map
  statusFilterMap = signal<Record<FeedbackStatus, boolean>>({
    New: true,
    UnderReview: true,
    Planned: false,
    Implemented: false,
    Rejected: false,
    Archived: false,
  });

  ngOnInit() {
    this.createForm();
    this.loadCurrentFilteredFeedbacks();
  }

  createForm() {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      category: [1, Validators.required],
      message: ['', [Validators.required, Validators.maxLength(4000)]],
      visibility: [1, Validators.required],
      displayName: [''],
    });
  }

  openDetail(item: FeedbackModel) {
    this._router.navigate(['feedback', item.id]).then();
  }

  toggleStatus(status: FeedbackStatus) {
    this.statusFilterMap.update((map) => ({
      ...map,
      [status]: !map[status],
    }));
    this.loadCurrentFilteredFeedbacks();
  }

  loadCurrentFilteredFeedbacks() {
    const selectedStatuses = Object.entries(this.statusFilterMap())
      .filter(([_, checked]) => checked)
      .map(([status]) => status as FeedbackStatus); // Hier bleiben es die Strings ('New', etc.)

    if (selectedStatuses.length === 0) {
      this.items.set([]);
      return;
    }

    this.loading.set(true);
    this._feedbackService.getFeedbacksByStatus(selectedStatuses).subscribe({
      next: (res) => {
        this.items.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  categoryKey(category: number): string {
    switch (category) {
      case 0:
        return 'Feedback.Category.Improvement';
      case 1:
        return 'Feedback.Category.Suggestion';
      case 2:
        return 'Feedback.Category.Wish';
      case 3:
        return 'Feedback.Category.EventIdea';
      case 4:
        return 'Feedback.Category.RulesProcess';
      case 5:
        return 'Feedback.Category.CommunicationTools';
      case 6:
        return 'Feedback.Category.Complaint';
      case 7:
        return 'Feedback.Category.Reclamation';
      case 8:
        return 'Feedback.Category.Conflict';
      case 9:
        return 'Feedback.Category.LeadershipFeedback';
      case 99:
      default:
        return 'Feedback.Category.Other';
    }
  }

  getStatusKey(statusNumber: number): string {
    switch (statusNumber) {
      case 0: return 'Feedback.Status.New';
      case 1: return 'Feedback.Status.UnderReview';
      case 2: return 'Feedback.Status.Planned';
      case 3: return 'Feedback.Status.Implemented';
      case 4: return 'Feedback.Status.Rejected';
      case 5: return 'Feedback.Status.Archived';
      default: return 'Feedback.Status.New';
    }
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const newFeedback: CreateFeedbackModel = this.form.value as CreateFeedbackModel;

    this._feedbackService.createFeedback(newFeedback).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        if (res) {
          this.loadCurrentFilteredFeedbacks();
          this.form.reset({ category: 1, visibility: 1, displayName: '' });
          this._notification.show(this._translate.instant('Feedback.Form.Success'), 'success');
        } else {
          this._notification.show(this._translate.instant('Feedback.Form.Error'), 'error');
        }
      },
      error: (err) => {
        console.error(err);
        this.isSubmitting.set(false);
        this._notification.show(this._translate.instant('Feedback.Form.Error'), 'error');
      },
    });
  }
}
