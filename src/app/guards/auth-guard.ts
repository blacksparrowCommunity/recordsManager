// src/app/guards/auth.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Auth } from '../services/auth';


@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private auth: Auth, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const expectedRole = route.data['role'] as string | undefined;

    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return false;
    }

    const role = this.auth.getRole();
    if (expectedRole && role !== expectedRole) {
      // redirect to their correct screen
      if (role === 'admin') this.router.navigate(['/admin']);
      else if (role === 'user') this.router.navigate(['/user']);
      else this.router.navigate(['/login']);
      return false;
    }
    return true;
  }
}
