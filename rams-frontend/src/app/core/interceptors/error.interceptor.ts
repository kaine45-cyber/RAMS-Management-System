import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { ApiError } from '../models/api-error.model';

const fallbackMessage = 'Unable to complete the request. Please try again.';

function normalizeError(error: HttpErrorResponse): ApiError {
  const maybeError = error.error as { message?: unknown } | null;
  const backendMessage = typeof maybeError?.message === 'string' ? maybeError.message : null;
  return {
    message: backendMessage ?? fallbackMessage,
    status: error.status
  };
}

export const errorInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        return throwError(() => normalizeError(error));
      }
      return throwError(() => ({ message: fallbackMessage, status: 0 } satisfies ApiError));
    })
  );
