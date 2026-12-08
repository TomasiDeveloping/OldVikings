import { Service, signal } from '@angular/core';

@Service()
export class LeadershipModeService {
  public isLeadershipUnlocked = signal<boolean>(
    sessionStorage.getItem('cmd_mode') === 'active'
  );

  unlock() {
    sessionStorage.setItem('cmd_mode', 'active');
    this.isLeadershipUnlocked.set(true);
  }

  lock() {
    sessionStorage.removeItem('cmd_mode');
    this.isLeadershipUnlocked.set(false);
  }
}
