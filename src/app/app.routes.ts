import { Routes } from '@angular/router';
import { UsersListComponent } from './components/users-list.component';
import { UserDetailComponent } from './components/user-detail.component';

export const routes: Routes = [
  { path: 'users', component: UsersListComponent },
  { path: 'user/:id', component: UserDetailComponent },
  { path: '', redirectTo: '/users', pathMatch: 'full' },
  { path: '**', redirectTo: '/users' },
];
