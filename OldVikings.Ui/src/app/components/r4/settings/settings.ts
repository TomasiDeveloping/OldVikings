import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../../../services/notification';
import { AuthService } from '../../../services/auth-service';

@Component({
  selector: 'app-settings',
  imports: [FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings implements OnInit {
  private notificationService = inject(NotificationService);
  private authService = inject(AuthService);

  showPassword = signal<boolean>(false);
  isSaving = signal<boolean>(false);

  memberPassword = signal<string>('');
  newPasswordInput = signal<string>('');

  ngOnInit() {
    this.loadSettings();
  }

  loadSettings() {
    this.authService.getCurrentPassword().subscribe({
      next: (data) => {
      this.memberPassword.set(data.password);
    },
      error: (error) => {
        console.error(error);
        this.notificationService.show('Failed to load settings', 'error');
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword.update((value) => !value);
  }

  saveMemberPassword() {
    const passwordToSave = this.newPasswordInput();
    if (!passwordToSave || passwordToSave.trim() === '') {
      this.notificationService.show('Password cannot be empty', 'error');
      return;
    }
    this.authService.updateMemberPassword(this.newPasswordInput()).subscribe({
      next: (data) => {
        this.memberPassword.set(data.password);
        this.notificationService.show('Successfully updated member password', 'success');
        sessionStorage.clear();
      },
      error: (error) => {
        console.error(error);
        this.notificationService.show('Failed to update member password', 'error');
      }
    });

    this.isSaving.set(true);
  }
}
