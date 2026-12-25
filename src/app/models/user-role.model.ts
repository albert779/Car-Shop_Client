import { Role } from './role.model';

export interface UserRole {
  id: number;
  name: string;
  lastName: string;
  email: string;
  roles: Role[];
}