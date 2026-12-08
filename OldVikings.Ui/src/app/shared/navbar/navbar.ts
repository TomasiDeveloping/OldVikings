import { Component, ElementRef, HostListener, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {  TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Language } from '../../models/language.model';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, TranslatePipe, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar implements OnInit {
  private translate = inject(TranslateService);
  private elementRef = inject(ElementRef);
  private authService = inject(AuthService);
  private router = inject(Router);

  isDropdownOpen = false;
  isMobileMenuOpen = false;

  private clickCount = 0;
  private clickTimer: any;

  get isLeadershipUnlocked() {
    return this.authService.isLeadershipUnlocked;
  }

  onSecretTriggerClick(): void {
    this.clickCount++;
    clearTimeout(this.clickTimer);

    if (this.clickCount >= 5) {
      this.clickCount = 0;
      this.router.navigate(['/r4-login']);
      return;
    }

    this.clickTimer = setTimeout(() => {
      this.clickCount = 0;
    }, 1500);
  }

  lockLeadershipSession(): void {
    this.authService.logout();
    this.router.navigate(['']);
  }

  languages = [
    { code: 'de', name: 'Deutsch', flag: 'de' },
    { code: 'en', name: 'English', flag: 'gb' },
    { code: 'fr', name: 'Français', flag: 'fr' },
    { code: 'it', name: 'Italiano', flag: 'it' },
    { code: 'es', name: 'Español', flag: 'es' },
    { code: 'tr', name: 'Türkçe', flag: 'tr' },
    { code: 'nl', name: 'Nederlands', flag: 'nl' },
    { code: 'no', name: 'Norsk', flag: 'no' },
    { code: 'da', name: 'Dansk', flag: 'dk' },
    { code: 'sv', name: 'Svenska', flag: 'se' },
  ];

  currentLangObj: Language = this.languages[1];

  ngOnInit(): void {
    const supportedCodes = this.languages.map((l) => l.code);
    this.translate.addLangs(supportedCodes);

    const browserLang = this.translate.getBrowserLang();
    const initialLang = browserLang && supportedCodes.includes(browserLang) ? browserLang : 'en';

    this.translate.use(initialLang);

    const found = this.languages.find((l) => l.code === initialLang);
    if (found) {
      this.currentLangObj = found;
    }
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }
  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  switchLang(lang: Language) {
    this.currentLangObj = lang;
    this.translate.use(lang.code);
    this.isDropdownOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (event?.target && !this.elementRef.nativeElement.contains(event.target)) {
      this.isDropdownOpen = false;
    }
  }
}
