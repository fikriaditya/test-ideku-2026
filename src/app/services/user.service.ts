import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id: number;
  name: string;
  address: {
    city: string;
    geo: {
      lat: string;
      lng: string;
    };
    street: string;
    suite: string;
    zipcode: string;
  }
  company?: {
    bs: string;
    catchPhrase: string;
    name: string;
  };
  email: string;
  username: string;
  phone?: string;
  website?: string;
  age?: number;
  gender?: string;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com/users';

  constructor(private http: HttpClient) {}

  // Fetch all users from API
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  // Get user by ID from array
  getUserById(users: User[], id: number): User | undefined {
    return users.find(u => u.id === id);
  }

  // Pagination helpers
  getPaginatedUsers(users: User[], page: number, pageSize: number = 5): User[] {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return users.slice(start, end);
  }

  getTotalPages(totalUsers: number, pageSize: number = 5): number {
    return Math.ceil(totalUsers / pageSize);
  }
}
