import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-combat',
  imports: [TranslatePipe],
  templateUrl: './combat.html',
  styleUrl: './combat.scss',
})
export class Combat {}
