import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../environments/environment';

import { UserRole } from '../app/models/user-role.model';
import { Role } from '../app/models/role.model';

@Injectable({
  providedIn: 'root'
})
export class RoleManagementService {

  private readonly apiUrl =
    `${environment.apiBaseUrl}/role-management`;

  constructor(private http: HttpClient) {}

  // GET ALL USERS
  getUsers(): Observable<UserRole[]> {

    return this.http.get<UserRole[]>(
      `${this.apiUrl}/users`
    );
  }

  // GET ALL AVAILABLE ROLES
  getRoles(): Observable<Role[]> {

    return this.http.get<Role[]>(
      `${this.apiUrl}/roles`
    );
  }

  // GET ROLES OF A USER
  getUserRoles(userId: number): Observable<Role[]> {

    return this.http.get<Role[]>(
      `${this.apiUrl}/users/${userId}/roles`
    );
  }

  // UPDATE USER ROLES
  updateUserRoles(
    userId: number,
    roleIds: number[]
  ): Observable<any> {

    return this.http.put(
      `${this.apiUrl}/users/${userId}/roles`,
      { roleIds }
    );
  }
}