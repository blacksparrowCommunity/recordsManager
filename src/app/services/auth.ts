// src/app/services/auth.service.ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { jwtDecode } from 'jwt-decode';

export interface DecodedToken { id?: string; role?: string; username?: string; exp?: number; iat?: number; }

@Injectable({ providedIn: 'root' })
export class Auth {
  private baseUrl = 'http://localhost:4000/api/auth';
  private authState = new BehaviorSubject<DecodedToken | null>(null);
  authState$ = this.authState.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // restore token only in browser
    if (isPlatformBrowser(this.platformId)) {
      const token = this.getToken();
      if (token) {
        const decoded = this.getDecodedToken();
        if (decoded) this.authState.next(decoded);
      }
    }
  }

  login(username: string, password: string) {
    return this.http.post<{ token: string, role: string, username: string }>(`${this.baseUrl}/login`, { username, password });
  }

  setSession(token: string) {
    if (isPlatformBrowser(this.platformId)) {
      try { localStorage.setItem('token', token); } catch (e) { console.warn(e); }
      this.authState.next(this.getDecodedToken());
    }
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      try { localStorage.removeItem('token'); } catch {}
    }
    this.authState.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try { return localStorage.getItem('token'); } catch { return null; }
  }

  getDecodedToken(): DecodedToken | null {
    const token = this.getToken();
    if (!token) return null;
    try { return jwtDecode<DecodedToken>(token); } catch { return null; }
  }

  isLoggedIn(): boolean {
    const decoded = this.getDecodedToken();
    if (!decoded) return false;
    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      this.logout();
      return false;
    }
    return true;
  }

  getRole(): string | null { return this.getDecodedToken()?.role ?? null; }
}
