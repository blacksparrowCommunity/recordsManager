import { Component } from '@angular/core';
import { Auth } from '../../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  username = '';
  password = '';
  error = '';

  constructor(private auth: Auth, private router: Router) { }

  submit() {
    this.error = '';
    if (!this.username || !this.password) {
      this.error = 'Please enter username and password';
      return;
    }
    this.auth.login(this.username, this.password).subscribe({
      next: (res) => {
        this.auth.setSession(res.token);
        if (res.role === 'admin') this.router.navigate(['/admin']);
        else this.router.navigate(['/user']);
      },
      error: (err) => {
        this.error = err?.error?.message || 'Login failed';
      }
    });
  }

}
