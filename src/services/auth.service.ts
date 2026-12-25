

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { LocalStorageService } from './local-storage';
import { APIResponseBase } from '../_shared/interfaces/api.response.base';



interface UserClaims {
  firstName: string;
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress": string;
  id: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role": string;
  roleId: string;

 role?: string | string[];

  

  exp: number;
  iss: string;
  aud: string;
}


// API response contains only token
interface LoginResponse {
  token: string
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly API_LOGIN = 'auth';
  private readonly TOKEN_KEY = 'token';
  //   private readonly API = 'auth';

  constructor(private http: HttpClient, private storageService: LocalStorageService) { }

getRoles(): string[] {
  const user = this.getUser();

  if (!user) {
    return [];
  }

  const roleClaim =
    user['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']
    ?? user['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']
    ?? user.role;

  if (!roleClaim) {
    return [];
  }

  return Array.isArray(roleClaim) ? roleClaim : [roleClaim];
}

// Check role by name
hasRole(roleName: string): boolean {
  return this.getRoles().some(
    role => role.toLowerCase() === roleName.toLowerCase()
  );
}

// Check role by ID (legacy single-role check)
hasRoleId(roleId: number): boolean {
  return this.getRoleId() === roleId;
}

  // ===== LOGIN =====
  login(credentials: { email: string; password: string }): Observable<boolean> {
    return this.http
      .post<APIResponseBase<LoginResponse>>(`${this.API_LOGIN}/login`, credentials)
      .pipe(
        map((res: APIResponseBase<LoginResponse>) => {

          if (!res || !res.data.token) {
            //return false
            throw new Error('Invalid login response');
          }

          // ✅ Save ONLY token string
          this.storageService.setValueInStore(this.TOKEN_KEY, res.data.token);
          return res.success;
        })
      );
  }


  //   // ==============================
  //   // REGISTER
  //   // ==============================
  register(data: {
    email: string;
    password: string;
    name: string;
  }): Observable<APIResponseBase<string>> {

    return this.http.post<APIResponseBase<string>>(
      `${this.API_LOGIN}/register`,
      {
        ...data,
        roleId: 2 // Default roleId for new users
      }
    );
  }
  // ===== LOGOUT =====
  logout(): void {
    // this.storageService.removeValueFromStore(this.TOKEN_KEY);
    // this.storageService.removeValueFromStore(this.ROLE_KEY);
    this.storageService.clearAll();
  }

  // ===== GET TOKEN =====
  getToken(): string | null {
    return this.storageService.getValueFromStore(this.TOKEN_KEY);
  }

  // ===== CHECK LOGIN =====
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRoleId(): number {
    const userClaims = this.getUser();
    if (!userClaims) {
      return -1; // or throw an error, or return a default value
    }
    const roleIDString = userClaims.roleId;
    return Number(roleIDString);
  }

  /*
  hasRole(roleId: number): boolean {
    return this.getRoleId() === roleId;
  }
    */

  getUser(): UserClaims | null {
    const token = this.getToken();
    if (token == null) {
      return null;
    }
    return this.getUserClainsFromToken(token);
  }
  setToken(token: string): void {
    this.storageService.setValueInStore(this.TOKEN_KEY, token);
  }

  refreshToken(): Observable<any> {

  return this.http.post<any>(
    `${this.API_LOGIN}/refresh`,
    {},
    { withCredentials: true }
  );
}

  private getUserClainsFromToken(token: string): UserClaims | null {
    if (!token) {
      return null;
    }

    const payloadRaw = token.split('.')[1];

    const decodedPayload = atob(
      payloadRaw.replace(/-/g, '+').replace(/_/g, '/')
    );

    const payload = JSON.parse(decodedPayload);
    return payload;




    
  }
}

