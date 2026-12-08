import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth-service';

export const allianceAuthGuard: CanActivateFn = async (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  if (!authService.isAuthorized()) {
    router.navigate(['/login'], {queryParams: {returnUrl: state.url}});
    return false;
  }

  if (authService.isSessionValidated()) {
    return true;
  }

  const isValidVersion = await authService.validateSessionVersion();

  if (!isValidVersion) {
    router.navigate(['/login'], {queryParams: {returnUrl: state.url}});
    return false;
  }

  return true;

};
