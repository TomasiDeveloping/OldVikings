import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-memorial',
  imports: [TranslatePipe],
  templateUrl: './memorial.html',
  styleUrl: './memorial.scss',
})
export class Memorial {}
