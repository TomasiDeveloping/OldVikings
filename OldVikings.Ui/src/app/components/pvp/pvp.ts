import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-pvp',
  imports: [TranslatePipe],
  templateUrl: './pvp.html',
  styleUrl: './pvp.scss',
})
export class Pvp {}
