import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-bounty-hunter',
  imports: [TranslatePipe],
  templateUrl: './bounty-hunter.html',
  styleUrl: './bounty-hunter.scss',
})
export class BountyHunter {}
