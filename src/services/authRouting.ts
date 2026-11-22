import { UserRole } from './databaseService';

export interface IntendedLocation {
  pathname?: string;
  search?: string;
  hash?: string;
}

export const getPostLoginDestination = (role: UserRole | undefined, from?: IntendedLocation): string => {
  if (from?.pathname?.startsWith('/') && !from.pathname.startsWith('//')) {
    return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`;
  }
  if (role === 'admin') return '/admin/knowledge-base';
  if (role === 'intern') return '/interns-os/dashboard';
  return '/dashboard';
};
