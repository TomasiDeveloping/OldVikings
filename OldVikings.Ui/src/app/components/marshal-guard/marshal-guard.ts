import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-marshal-guard',
  imports: [TranslatePipe],
  templateUrl: './marshal-guard.html',
  styleUrl: './marshal-guard.scss',
})
export class MarshalGuard {}
