import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError(error => {
      let errorMessage = 'An unknown error occurred';
      if (error.status === 404) errorMessage = 'Resource not found';
      else if (error.status === 500) errorMessage = 'Server error';
      else if (error.status === 0) errorMessage = 'Network error - using local data';
      console.warn('HTTP Error intercepted:', errorMessage);
      return throwError(() => new Error(errorMessage));
    })
  );
};
