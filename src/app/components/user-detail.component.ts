import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { UserService, User } from '../services/user.service';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './user-detail.component.html',
  styleUrl: './user-detail.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly userService = inject(UserService);

  user = signal<User | undefined>(undefined);
  loading = signal(true);
  error = signal<string | null>(null);
  allUsers = signal<User[]>([]);

  ngOnInit() {
    this.loadUser();
  }

  private loadUser() {
    this.loading.set(true);
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.allUsers.set(users);
        const id = Number(this.route.snapshot.paramMap.get('id'));
        const foundUser = this.userService.getUserById(users, id);
        this.user.set(foundUser);
        this.error.set(foundUser ? null : 'User not found');
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load user');
        this.loading.set(false);
      },
    });
  }
}
