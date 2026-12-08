import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-seasons',
  imports: [TranslatePipe],
  templateUrl: './seasons.html',
  styleUrl: './seasons.scss',
})
export class Seasons {}
