import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-arms-race',
  imports: [TranslatePipe],
  templateUrl: './arms-race.html',
  styleUrl: './arms-race.scss',
})
export class ArmsRace {}
