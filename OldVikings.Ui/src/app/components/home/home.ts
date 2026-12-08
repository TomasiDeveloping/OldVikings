import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { VsDayModel } from '../../models/vsDay.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class HomeComponent implements OnInit {
  @ViewChild('player') audioPlayer!: ElementRef<HTMLAudioElement>;

  private translate = inject(TranslateService);

  isPlaying = false;
  vsDay: VsDayModel | null = null;

  ngOnInit(): void {
// Aktuelle UTC Zeit
    const now = new Date();
    const utcHours = now.getUTCHours();

    // Der Server-Tag wechselt bei UTC 02:00 Uhr.
    // Das bedeutet:
    // Wenn UTC 02:00 Uhr ist, ist auf dem Server 00:00 Uhr (neuer Tag).
    // Wir ziehen also immer 2 Stunden von der UTC-Zeit ab.

    // Wir erstellen ein Datum, das die "Server-Stunden" simuliert
    const serverTime = new Date(now.getTime() - (2 * 60 * 60 * 1000));

    // Jetzt holen wir den Tag basierend auf dieser Server-Zeit
    // 0 = Sonntag, 1 = Montag, etc.
    const currentServerDay = serverTime.getUTCDay();

    if (currentServerDay > 0 && currentServerDay <= 6) {
      this.vsDay = {
        dayKey: `Day${currentServerDay}`,
        link: `day${currentServerDay}`
      };
    } else {
      this.vsDay = null; // Sonntag = Kein VS Tag
    }
  }


  togglePlay() {
    const audio = this.audioPlayer.nativeElement;
    if (this.isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    this.isPlaying = !this.isPlaying;
  }
}
