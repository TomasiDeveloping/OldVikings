import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-decorations-tier',
  imports: [TranslatePipe],
  templateUrl: './decorations-tier.html',
  styleUrl: './decorations-tier.scss',
})
export class DecorationsTier {}
