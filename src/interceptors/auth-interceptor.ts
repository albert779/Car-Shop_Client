import {
  HttpRequest,
  HttpHandlerFn,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';

import {
  Observable,
  catchError,
  switchMap,
  throwError
} from 'rxjs';

import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const AuthInterceptor = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {

  const authService = inject(AuthService);

  const isLoginRequest = req.url.includes('/auth/login');
  const isRefreshRequest = req.url.includes('/auth/refresh');

  // LOGIN: allow the browser to receive the refresh cookie.
  if (isLoginRequest) {
    return next(req.clone({
      withCredentials: true
    }));
  }

  // REFRESH: send the HttpOnly refresh cookie.
  if (isRefreshRequest) {
    return next(req.clone({
      withCredentials: true
    }));
  }

  // Read access token as a plain string.
  const token = authService.getToken();

  console.log('AuthInterceptor - token exists:', !!token);
  console.log('AuthInterceptor - request URL:', req.url);

  // Attach access token.
  const authRequest = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(authRequest).pipe(

    catchError((error: HttpErrorResponse) => {

      // Refresh only on 401 Unauthorized.
      if (error.status !== 401) {
        return throwError(() => error);
      }

      // Never refresh login or refresh requests.
      if (isLoginRequest || isRefreshRequest) {
        return throwError(() => error);
      }

      // Request a new access token.
      return authService.refreshToken().pipe(

        switchMap((response: { token: string }) => {

          if (!response?.token) {
            authService.logout();
            return throwError(
              () => new Error('Refresh response did not contain a token')
            );
          }

          // Save new access token.
          authService.setToken(response.token);

          // Retry original request.
          const retryRequest = req.clone({
            withCredentials: true,
            setHeaders: {
              Authorization: `Bearer ${response.token}`
            }
          });

          return next(retryRequest);
        }),

        catchError((refreshError) => {
          authService.logout();
          return throwError(() => refreshError);
        })
      );
    })
  );
};
