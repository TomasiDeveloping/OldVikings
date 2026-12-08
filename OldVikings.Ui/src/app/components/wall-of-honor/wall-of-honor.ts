import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-wall-of-honor',
  imports: [TranslatePipe],
  templateUrl: './wall-of-honor.html',
  styleUrl: './wall-of-honor.scss',
})
export class WallOfHonor {}
