import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-glittering-market',
  imports: [TranslatePipe],
  templateUrl: './glittering-market.html',
  styleUrl: './glittering-market.scss',
})
export class GlitteringMarket {}
