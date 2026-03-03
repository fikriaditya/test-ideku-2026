import { Component, OnInit, OnDestroy, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserService, User } from '../services/user.service';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersListComponent implements OnInit, OnDestroy {
  readonly userService = inject(UserService);

  // State signals for loading, pagination, and users
  allUsers = signal<User[]>([]);
  searchTerm = signal('');
  currentPage = signal(1);
  pageSize = 5;
  loading = signal(true);
  error = signal<string | null>(null);

  // Search subject use for debouncing
  private searchSubject = new Subject<string>();
  private searchSubscription!: Subscription;

  // Computed (get filtered user)
  filteredUsers = computed(() => {
    const search = this.searchTerm().toLowerCase();
    if (!search) {
      return this.allUsers();
    }
    return this.allUsers().filter(user =>
      user.name.toLowerCase().includes(search) ||
      user.username.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search)
    );
  });

  // Computed values for pagination
  paginatedUsers = computed(() => {
    return this.userService.getPaginatedUsers(
      this.filteredUsers(),
      this.currentPage(),
      this.pageSize
    );
  });


  totalPages = computed(() => {
    return this.userService.getTotalPages(this.filteredUsers().length, this.pageSize);
  });

  ngOnInit() {
    this.loadUsers();
    
    // Set up search debouncing
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe((term) => {
      this.searchTerm.set(term);
      this.currentPage.set(1); // Reset to first page on search
    });
  }

  ngOnDestroy() {
    this.searchSubscription?.unsubscribe();
  }

  loadUsers() {
    this.loading.set(true);
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.allUsers.set(data);
        this.currentPage.set(1);
        this.error.set(null);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load users');
        this.loading.set(false);
      },
    });
  }

  // Event Handler
  onSearchChange(term: string) {
    this.searchSubject.next(term);
  }
  // prev
  onPrevPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
    }
  }
  // next
  onNextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
    }
  }
  // spesifik page
  goToPage(page: number) {
    const validPage = Math.max(1, Math.min(page, this.totalPages()));
    this.currentPage.set(validPage);
  }

  // generate page numbers for dispay and pagination 
  getPageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages = [];

    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }
}
