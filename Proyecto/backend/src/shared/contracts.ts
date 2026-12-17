export type Role = 'ADMIN' | 'PROVIDER' | 'CLIENT';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'BANNED';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AuthenticatedUser {
  id: string;
  role: Role;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}
