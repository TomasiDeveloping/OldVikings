import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../services/auth-service';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-r4-login',
  imports: [TranslatePipe, FormsModule, RouterLink],
  templateUrl: './r4-login.html',
  styleUrl: './r4-login.scss',
})
export class R4Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  password = signal<string>('')
  showPassword = signal(false);
  errorMessage = signal<string>('');
  isLoading = signal<boolean>(false);

  onLogin() {
    if (!this.password().trim()) {
      return;
    }
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.r4Login(this.password()).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/train-settings']);
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('R4Login.Error');
      },
    });
  }
}
