import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-missile-squad',
  imports: [TranslatePipe],
  templateUrl: './missile-squad.html',
  styleUrl: './missile-squad.scss',
})
export class MissileSquad {}
