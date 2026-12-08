import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-waterfall',
  imports: [TranslatePipe],
  templateUrl: './waterfall.html',
  styleUrl: './waterfall.scss',
})
export class WaterfallComponent {}
