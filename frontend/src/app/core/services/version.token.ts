import { InjectionToken } from '@angular/core';
import { VERSION_ACTUAL } from '../../version';
import { Version } from '../models/version.model';

export const VERSION = new InjectionToken<Version>('Versión de la aplicación', {
  providedIn: 'root',
  factory: () => VERSION_ACTUAL,
});
