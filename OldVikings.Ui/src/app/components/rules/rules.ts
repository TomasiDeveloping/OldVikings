import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-rules',
  imports: [CommonModule, TranslatePipe, RouterLink],
  standalone: true,
  templateUrl: './rules.html',
  styleUrl: './rules.scss',
})
export class RulesComponent {}
