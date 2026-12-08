import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../services/auth-service';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [TranslatePipe, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  password = signal<string>('');
  showPassword = signal(false);
  errorMessage = signal<boolean>(false);
  isLoading = signal<boolean>(false);

  async checkPassword() {
    if (!this.password().trim()) return;

    this.isLoading.set(true);
    this.errorMessage.set(false);

    const success = await this.authService.login(this.password());

    this.isLoading.set(false);

    if (success) {
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/alliance';
      this.router.navigateByUrl(returnUrl).then();
    } else {
      this.errorMessage.set(true);
    }
  }
}
