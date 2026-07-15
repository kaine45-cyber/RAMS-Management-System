import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function dateRangeValidator(startKey = 'startDate', endKey = 'endDate'): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const start = control.get(startKey)?.value as string | null | undefined;
    const end = control.get(endKey)?.value as string | null | undefined;

    if (!start || !end) {
      return null;
    }

    return new Date(end) >= new Date(start) ? null : { dateRange: true };
  };
}
