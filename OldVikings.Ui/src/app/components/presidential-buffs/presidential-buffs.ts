import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-presidential-buffs',
  imports: [TranslatePipe],
  templateUrl: './presidential-buffs.html',
  styleUrl: './presidential-buffs.scss',
})
export class PresidentialBuffs {}
