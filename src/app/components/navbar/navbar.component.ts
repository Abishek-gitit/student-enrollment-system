import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, MatBadgeModule],
  template: `
    <mat-toolbar class="navbar-toolbar" color="primary">
      <div class="navbar-brand">
        <mat-icon class="brand-icon">school</mat-icon>
        <span class="brand-text">EduEnroll</span>
      </div>

      <div class="navbar-spacer"></div>

      <nav class="navbar-nav" *ngIf="!isMobile">
        <a mat-button routerLink="/dashboard" routerLinkActive="active-link" class="nav-link">
          <mat-icon>dashboard</mat-icon>
          <span>Dashboard</span>
        </a>
        <a mat-button routerLink="/students" routerLinkActive="active-link" class="nav-link">
          <mat-icon>people</mat-icon>
          <span>Students</span>
        </a>
        <a mat-button routerLink="/courses" routerLinkActive="active-link" class="nav-link">
          <mat-icon>menu_book</mat-icon>
          <span>Courses</span>
        </a>
        <a mat-raised-button color="accent" routerLink="/enroll" class="enroll-btn">
          <mat-icon>add_circle</mat-icon>
          <span>Enroll</span>
        </a>
      </nav>

      <button mat-icon-button *ngIf="isMobile" [matMenuTriggerFor]="mobileMenu">
        <mat-icon>menu</mat-icon>
      </button>
      <mat-menu #mobileMenu="matMenu">
        <a mat-menu-item routerLink="/dashboard"><mat-icon>dashboard</mat-icon> Dashboard</a>
        <a mat-menu-item routerLink="/students"><mat-icon>people</mat-icon> Students</a>
        <a mat-menu-item routerLink="/courses"><mat-icon>menu_book</mat-icon> Courses</a>
        <a mat-menu-item routerLink="/enroll"><mat-icon>add_circle</mat-icon> Enroll</a>
      </mat-menu>
    </mat-toolbar>
  `,
  styles: [`
    .navbar-toolbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      background: linear-gradient(135deg, #1565c0 0%, #0d47a1 100%) !important;
    }
    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
    }
    .brand-icon { font-size: 28px; width: 28px; height: 28px; }
    .brand-text { font-size: 1.4rem; font-weight: 700; letter-spacing: -0.5px; font-family: 'DM Serif Display', serif; }
    .navbar-spacer { flex: 1; }
    .navbar-nav { display: flex; align-items: center; gap: 4px; }
    .nav-link { 
      display: flex; align-items: center; gap: 6px; 
      border-radius: 8px; opacity: 0.85; transition: all 0.2s;
    }
    .nav-link:hover { opacity: 1; background: rgba(255,255,255,0.15) !important; }
    .active-link { opacity: 1; background: rgba(255,255,255,0.2) !important; }
    .enroll-btn { margin-left: 8px; border-radius: 20px !important; }
  `]
})
export class NavbarComponent implements OnInit {
  isMobile = false;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.checkMobile();
    window.addEventListener('resize', () => this.checkMobile());
  }

  checkMobile(): void {
    this.isMobile = window.innerWidth < 768;
  }
}
