/*
import { inject } from '@angular/core';

import {
  CanActivateFn,
  Router
} from '@angular/router';

import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {

  const authService = inject(AuthService);

  const router = inject(Router);

  console.log('User roles:', authService.getRoles());
  console.log('Is Admin:', authService.hasRole('Admin'));

  if (authService.hasRole('Admin')||
    authService.hasRole('Manager')) {
    return true;
  }

  return router.createUrlTree(['/dashboard']);
};
*/


import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isAdmin = authService.hasRole('Admin');
  const isManager = authService.hasRole('Manager');

  console.log('User roles:', authService.getRoles());

  if (isAdmin || isManager) {
    return true;
  }

  return router.createUrlTree(['/unauthorized']);
};
