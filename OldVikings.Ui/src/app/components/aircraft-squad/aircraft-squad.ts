import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-aircraft-squad',
  imports: [TranslatePipe],
  templateUrl: './aircraft-squad.html',
  styleUrl: './aircraft-squad.scss',
})
export class AircraftSquad {}
