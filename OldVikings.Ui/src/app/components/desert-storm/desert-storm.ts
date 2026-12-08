import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-desert-storm',
  imports: [TranslatePipe],
  templateUrl: './desert-storm.html',
  styleUrl: './desert-storm.scss',
})
export class DesertStorm {
  openSections: { [key: string]: boolean } = {
    desertStorm: false
  };

  toggleSection(section: string): void {
    this.openSections[section] = !this.openSections[section];
  }
}
