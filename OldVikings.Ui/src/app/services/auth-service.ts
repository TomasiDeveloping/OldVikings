import { inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { firstValueFrom, Observable, tap } from 'rxjs';

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private readonly TOKEN_KEY = 'r4_session_token';

  private readonly apiUrl = `${environment.apiBaseUrl}/authorizations`;

  public isLeadershipUnlocked = signal<boolean>(this.hasToken());

  isAuthorized(): boolean {
    return localStorage.getItem('alliance_authorized') === 'true';
  }

  isSessionValidated(): boolean {
    return sessionStorage.getItem('alliance_session_valid') === 'true';
  }

  r4Login(password: string): Observable<{token: string}> {
    return this.http.post<{token: string}>(this.apiUrl + '/r4-login', {password: password}).pipe(
      tap(response => {
        sessionStorage.setItem(this.TOKEN_KEY, response.token);
        this.isLeadershipUnlocked.set(true);
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
    this.isLeadershipUnlocked.set(false);
  }

  getToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return this.hasToken();
  }

  getCurrentPassword(): Observable<{password: string}> {
    return this.http.get<{password: string}>(this.apiUrl + '/current');
  }

  updateMemberPassword(newPassword: string): Observable<{password: string}> {
    return this.http.post<{password: string}>(this.apiUrl + '/update-password', {newPassword: newPassword})
  }

  async login(password: string): Promise<boolean> {
    try {
      const response: any = await firstValueFrom(this.http.post(this.apiUrl + '/login', {password: password}));

      if (response && response.success) {
        localStorage.setItem('alliance_authorized', 'true');
        localStorage.setItem('alliance_version', String(response.version || 1));
        sessionStorage.setItem('alliance_session_valid', 'true');
        return true;
      }
      return false;
    }
    catch {
      return false;
    }
  }

  async validateSessionVersion(): Promise<boolean> {
    try {
      const response: any = await firstValueFrom(
        this.http.get(this.apiUrl + '/version')
      );

      const serverVersion = Number(response?.currentVersion || 1);
      const localVersion = Number(localStorage.getItem('alliance_version') || 1);

      if (serverVersion !== localVersion) {
        this.clearAuth();
        return false;
      }

      sessionStorage.setItem('alliance_session_valid', 'true');
      return true;
    } catch {
      // Bei Netzwerkfehlern der API sicherheitshalber erlauben (Fallback)
      return true;
    }
  }

  clearAuth(): void {
    localStorage.removeItem('alliance_authorized');
    localStorage.removeItem('alliance_version');
    sessionStorage.clear();
  }

  private hasToken(): boolean {
    return !!sessionStorage.getItem(this.TOKEN_KEY);
  }

}
