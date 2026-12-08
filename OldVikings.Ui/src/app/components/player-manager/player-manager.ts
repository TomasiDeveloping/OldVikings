import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-player-manager',
  imports: [TranslatePipe],
  templateUrl: './player-manager.html',
  styleUrl: './player-manager.scss',
})
export class PlayerManager {}
