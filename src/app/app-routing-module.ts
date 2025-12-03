import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { AdminScreen } from './pages/admin-screen/admin-screen';
import { UserScreen } from './pages/user-screen/user-screen';
import { Auth } from './services/auth';
import { AuthGuard } from './guards/auth-guard';

const routes: Routes = [
   { path: '', component: Login },
  { path: 'login', component: Login },
  { path: 'admin', component: AdminScreen, canActivate: [AuthGuard], data: { role: 'admin' } },
  { path: 'user', component: UserScreen, canActivate: [AuthGuard], data: { role: 'user' } },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
