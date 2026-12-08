import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-wanted-boss',
  imports: [TranslatePipe],
  templateUrl: './wanted-boss.html',
  styleUrl: './wanted-boss.scss',
})
export class WantedBoss {}
