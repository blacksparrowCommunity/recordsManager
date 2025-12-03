import { Component, OnInit, signal } from '@angular/core';
import { Auth } from './services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App implements OnInit {

  constructor(private auth: Auth, private router: Router) {}

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
    const role = this.auth.getRole();
    if (role === 'admin') this.router.navigate(['/admin']);
    else this.router.navigate(['/user']);
  } else {
    this.router.navigate(['/login']);
  }
  }
  protected readonly title = signal('recordsManager');
}
