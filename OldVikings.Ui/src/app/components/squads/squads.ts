import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-squads',
  imports: [TranslatePipe],
  templateUrl: './squads.html',
  styleUrl: './squads.scss',
})
export class SquadsComponent {}
