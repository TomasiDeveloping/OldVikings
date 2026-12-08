import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-exclusive-weapons',
  imports: [TranslatePipe],
  templateUrl: './exclusive-weapons.html',
  styleUrl: './exclusive-weapons.scss',
})
export class ExclusiveWeapons {}
