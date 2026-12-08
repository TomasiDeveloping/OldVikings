import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FeedbackService } from '../../../services/feedback-service';
import { TranslatePipe } from '@ngx-translate/core';
import { FeedbackModel } from '../../../models/feedback.model';
import { DatePipe } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FeedbackStatusCode } from '../../../helpers/feedbackStatus';
import { FeedbackHistoryModel } from '../../../models/feedbackHistory.model';
import { TranslationRequestModel } from '../../../models/translationRequest.model';
import { DeeplTranslateService } from '../../../services/deepl-translate-service';

@Component({
  selector: 'app-feedback-detail',
  imports: [TranslatePipe, DatePipe],
  templateUrl: './feedback-detail.html',
  styleUrl: './feedback-detail.scss',
})
export class FeedbackDetail implements OnInit {
  item = signal<FeedbackModel | null>(null);
  history = signal<FeedbackHistoryModel[]>([]);
  loading = signal<boolean>(false);
  historyLoading = signal<boolean>(false);
  voting = signal<boolean>(false);

  translatedMessage = signal<string>('');
  browserLang = signal<string>('en');
  loadingTranslation = signal<boolean>(false);
  translationError = signal<boolean>(false);

  private readonly _route = inject(ActivatedRoute);
  private readonly _router = inject(Router);
  private readonly _feedbackService = inject(FeedbackService);
  private readonly _deeplService = inject(DeeplTranslateService);
  private readonly _sanitizer = inject(DomSanitizer);

  private readonly _votedKey = 'ov_feedback_voted_ids';

  ngOnInit() {
    const id = this._route.snapshot.paramMap.get('id');
    if (!id) {
      this._router.navigate(['feedback']).then();
      return;
    }

    this.browserLang.set(navigator.language.split('-')[0]);
    this.load(id);
  }

  private load(id: string) {
    this.loading.set(true);

    this._feedbackService.getFeedback(id).subscribe({
      next: (item) => {
        this.item.set(item);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        console.log(err);
      }
    });

    this.historyLoading.set(true);
    this._feedbackService.getHistory(id).subscribe({
      next: (history) => {
        this.history.set(history);
        this.historyLoading.set(false);
      },
      error: (err) => {
        this.historyLoading.set(false);
        console.log(err);
      }
    });
  }

  translateMessage() {
    const currentItem = this.item();
    if (!currentItem?.message) return;

    // Wenn bereits übersetzt, zurückschalten auf Original
    if (this.translatedMessage()) {
      this.translatedMessage.set('');
      return;
    }

    this.loadingTranslation.set(true);
    const request: TranslationRequestModel = {
      language: this.browserLang(),
      text: currentItem.message
    };

    this._deeplService.translateText(request).subscribe({
      next: (result) => {
        if (result) {
          this.translatedMessage.set(result.translatedText);
          this.loadingTranslation.set(false);
          this.translationError.set(false);
        } else {
          this.loadingTranslation.set(false);
          this.translatedMessage.set('');
          this.translationError.set(true);
        }
      },
      error: (err) => {
        this.loadingTranslation.set(false);
        this.translatedMessage.set('');
        this.translationError.set(true);
        console.log(err);
      }
    });
  }

  // Signal für formatierte & sichere HTML-Ausgabe (klickbare Links + Zeilenumbrüche)
  formattedMessage = computed<SafeHtml>(() => {
    const textToDisplay = this.translatedMessage() || this.item()?.message || '';
    if (!textToDisplay) return '';

    const escapedText = this.escapeHtml(textToDisplay);
    const linkedText = escapedText.replace(
      /(https?:\/\/[^\s<]+)/g,
      (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-cyan-400 hover:text-cyan-300 underline break-all">${url}</a>`
    );

    const htmlWithBreaks = linkedText.replace(/\n/g, '<br>');
    return this._sanitizer.bypassSecurityTrustHtml(htmlWithBreaks);
  });

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  back() {
    this._router.navigate(['feedback']).then();
  }

  canVote(): boolean {
    const currentItem = this.item();
    if (!currentItem) return false;

    const isOpen = (
      currentItem.status === FeedbackStatusCode.New ||
      currentItem.status === FeedbackStatusCode.UnderReview
    );

    if (!isOpen) return false;
    return !this.hasVoted(currentItem.id);
  }

  vote(): void {
    const currentItem = this.item();
    if (!currentItem || !this.canVote()) {
      return;
    }
    this.voting.set(true);
    const id = currentItem.id;

    this._feedbackService.vote(id).subscribe({
      next: (success) => {
        if (success) {
          this.markVoted(id);
          this.voting.set(false);
          this.load(id);
        } else {
          this.voting.set(false);
        }
      },
      error: (err) => {
        this.voting.set(false);
        console.log(err);
      }
    });
  }


  categoryKey(category: number): string {
    switch (category) {
      case 0: return 'Feedback.Category.Improvement';
      case 1: return 'Feedback.Category.Suggestion';
      case 2: return 'Feedback.Category.Wish';
      case 3: return 'Feedback.Category.EventIdea';
      case 4: return 'Feedback.Category.RulesProcess';
      case 5: return 'Feedback.Category.CommunicationTools';
      case 6: return 'Feedback.Category.Complaint';
      case 7: return 'Feedback.Category.Reclamation';
      case 8: return 'Feedback.Category.Conflict';
      case 9: return 'Feedback.Category.LeadershipFeedback';
      case 10:
      case 99:
      default: return 'Feedback.Category.Other';
    }
  }

  alreadyVoted(): boolean {
    const currentItem = this.item();
    return currentItem ? this.hasVoted(currentItem.id) : false;
  }

  private getVotedIds(): string[] {
    if (typeof sessionStorage === 'undefined') return [];
    const raw = sessionStorage.getItem(this._votedKey);
    if (!raw) return [];
    try {
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  private setVotedIds(ids: string[]): void {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.setItem(this._votedKey, JSON.stringify(ids));
  }

  private hasVoted(feedbackId: string): boolean {
    return this.getVotedIds().includes(feedbackId);
  }

  private markVoted(feedbackId: string): void {
    const current = this.getVotedIds();
    if (!feedbackId) return;
    if (!current.includes(feedbackId)) {
      current.push(feedbackId);
      this.setVotedIds(current);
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

}
