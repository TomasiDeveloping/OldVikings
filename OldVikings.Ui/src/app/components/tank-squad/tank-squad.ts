import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-tank-squad',
  imports: [TranslatePipe],
  templateUrl: './tank-squad.html',
  styleUrl: './tank-squad.scss',
})
export class TankSquad {}
