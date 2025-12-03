import { Component } from '@angular/core';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-user-screen',
  standalone: false,
  templateUrl: './user-screen.html',
  styleUrl: './user-screen.css',
})
export class UserScreen {
 username = '';
  constructor(private auth: Auth) {
    const dec = this.auth.getDecodedToken();
    this.username = dec?.username || '';
  }

  logout() { this.auth.logout(); }
}
