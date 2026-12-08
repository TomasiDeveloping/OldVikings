import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-alliance',
  imports: [TranslatePipe, RouterLink],
  templateUrl: './alliance.html',
  styleUrl: './alliance.scss',
})
export class Alliance implements OnInit, OnDestroy {
  localTime = signal<string>('');
  utcTime = signal<string>('');
  serverTime = signal<string>('');

  eventsList = signal<
    Array<{ name: string; localTimeString: string; badge: string; isServerEvent: boolean }>
  >([]);

  private timer: any;

  private rawEvents = [
    {
      key: 'AlliancePage.Events.ZombieSiege',
      getHour: (isDst: boolean) => (isDst ? 16 : 17),
      badge: 'PvE',
      isServer: false,
    },
    {
      key: 'AlliancePage.Events.Marshal',
      getHour: (isDst: boolean) => (isDst ? 16 : 17),
      badge: 'PvE',
      isServer: false,
    },
    { key: 'AlliancePage.Events.Canyon', getHour: () => 12, badge: 'PvP', isServer: false },
    { key: 'AlliancePage.Events.Desert', getHour: () => 18, badge: 'PvP', isServer: false },
    {
      key: 'AlliancePage.Events.GeneralServer',
      getHour: () => 12,
      badge: 'Server',
      isServer: true,
    },
  ];

  ngOnInit(): void {
    this.updateTimes();
    this.timer = setInterval(() => {
      this.updateTimes();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  private updateTimes(): void {
    const now = new Date();

    this.localTime.set(now.toLocaleTimeString());
    this.utcTime.set(now.toLocaleTimeString('en-GB', { timeZone: 'UTC' }));

    const serverUtcOffset = -2;
    const utcHours = now.getUTCHours();
    const utcMinutes = now.getUTCMinutes();
    const utcSeconds = now.getUTCSeconds();

    let totalSeconds = utcHours * 3600 + utcMinutes * 60 + utcSeconds;
    totalSeconds += serverUtcOffset * 3600;

    if (totalSeconds < 0) totalSeconds += 24 * 3600;
    if (totalSeconds >= 24 * 3600) totalSeconds %= 24 * 3600;

    const sHours = Math.floor(totalSeconds / 3600);
    const sMinutes = Math.floor((totalSeconds % 3600) / 60);
    const sSeconds = totalSeconds % 60;

    this.serverTime.set(
      `${String(sHours).padStart(2, '0')}:${String(sMinutes).padStart(2, '0')}:${String(sSeconds).padStart(2, '0')}`,
    );

    this.updateEventsLocalTimes(now);
  }

  private isDaylightSavingTime(date: Date): boolean {
    const year = date.getFullYear();
    const dstStart = new Date(year, 2, 31);
    dstStart.setDate(31 - dstStart.getDay());
    dstStart.setHours(2, 0, 0, 0);
    const dstEnd = new Date(year, 9, 31);
    dstEnd.setDate(31 - dstEnd.getDay());
    dstEnd.setHours(3, 0, 0, 0);
    return date >= dstStart && date < dstEnd;
  }

  private updateEventsLocalTimes(now: Date): void {
    const isDst = this.isDaylightSavingTime(now);

    const updated = this.rawEvents.map((ev) => {
      const serverHour = ev.getHour(isDst);
      const eventDate = new Date(now);
      const utcTargetHour = serverHour + 2;

      eventDate.setUTCHours(utcTargetHour, 0, 0, 0);
      const localTimeString = eventDate.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });

      return {
        name: ev.key,
        localTimeString: localTimeString,
        badge: ev.badge,
        isServerEvent: ev.isServer,
      };
    });

    this.eventsList.set(updated);
  }
}
