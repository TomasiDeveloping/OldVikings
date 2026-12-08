import { Component,  } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-basics',
  imports: [CommonModule,TranslatePipe],
  templateUrl: './basics.html',
  styleUrl: './basics.scss',
})
export class BasicsComponent  {

}
