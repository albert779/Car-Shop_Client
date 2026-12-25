/*
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { RoleManagementService }
  from '../../services/role-management.service';

import { UserRole } from '../models/user-role.model';
import { Role } from '../models/role.model';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-role-management',

  standalone: true,

  imports: [
    CommonModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule
  ],

  templateUrl: './role-management.html',

  styleUrl: './role-management.css'
})
export class RoleManagementComponent implements OnInit {

  users: UserRole[] = [];

  roles: Role[] = [];

  selectedUser: UserRole | null = null;

  selectedRoleIds: number[] = [];

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';

  constructor(
    private roleService: RoleManagementService
  ) {}

  ngOnInit(): void {

    this.loadUsers();

    this.loadRoles();
  }

  // LOAD USERS
  loadUsers(): void {

    this.loading = true;

    this.roleService.getUsers().subscribe({

      next: (users) => {

        this.users = users;

        this.loading = false;
      },

      error: (error) => {

        this.errorMessage =
          'Unable to load users.';

        this.loading = false;

        console.error(error);
      }
    });
  }

  // LOAD AVAILABLE ROLES
  loadRoles(): void {

    this.roleService.getRoles().subscribe({

      next: (roles) => {

        this.roles = roles;
      },

      error: (error) => {

        this.errorMessage =
          'Unable to load roles.';

        console.error(error);
      }
    });
  }

  // SELECT USER
  editUser(user: UserRole): void {

    this.selectedUser = user;

    this.selectedRoleIds =
      user.roles.map(role => role.id);

    this.errorMessage = '';

    this.successMessage = '';
  }

  // CHECK ROLE
  hasRole(roleId: number): boolean {

    return this.selectedRoleIds.includes(roleId);
    //return this.selectedRoleIds.includes(roleName);
    // return this.getRoles().includes(roleName);
  }

  // ADD OR REMOVE ROLE
  toggleRole(roleId: number, checked: boolean): void {

    if (checked) {

      if (!this.selectedRoleIds.includes(roleId)) {

        this.selectedRoleIds.push(roleId);
      }

    } else {

      this.selectedRoleIds =
        this.selectedRoleIds.filter(id => id !== roleId);
    }
  }

  // SAVE CHANGES
  saveRoles(): void {

    if (!this.selectedUser) {
      return;
    }

    this.saving = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.roleService.updateUserRoles(
      this.selectedUser.id,
      this.selectedRoleIds
    ).subscribe({

      next: () => {

        this.saving = false;

        this.successMessage =
          'Roles updated successfully.';

        this.selectedUser = null;

        this.loadUsers();
      },

      error: (error) => {

        this.saving = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to update roles.';

        console.error(error);
      }
    });
  }

  // CANCEL EDITING
  cancelEdit(): void {

    this.selectedUser = null;

    this.selectedRoleIds = [];

    this.errorMessage = '';
  }
}
  */


import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  MatDialog,
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA
} from '@angular/material/dialog';

import { RoleManagementService } from '../../services/role-management.service';
import { UserRole } from '../models/user-role.model';
import { Role } from '../models/role.model';

// -----------------------------
// ROLE EDITOR POPUP
// -----------------------------
@Component({
  selector: 'app-role-editor-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatCheckboxModule,
    MatButtonModule,
     MatDialogModule
  ],
  template: `
    <h2 mat-dialog-title>
      Manage Roles: {{ data.user.name }} {{ data.user.lastName }}
    </h2>

    <mat-dialog-content>
      <p>{{ data.user.email }}</p>

      <h3>Available Roles</h3>

      <div *ngFor="let role of data.roles">
        <mat-checkbox
          [checked]="selectedRoleIds.includes(role.id)"
          (change)="toggleRole(role.id, $event.checked)">
          {{ role.name }}
        </mat-checkbox>
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="cancel()">Cancel</button>

      <button mat-raised-button color="primary" (click)="save()">
        Save Changes
      </button>
    </mat-dialog-actions>
  `
})
export class RoleEditorDialogComponent {

  selectedRoleIds: number[];

  constructor(
    private dialogRef: MatDialogRef<RoleEditorDialogComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      user: UserRole;
      roles: Role[];
      selectedRoleIds: number[];
    }
  ) {
    this.selectedRoleIds = [...data.selectedRoleIds];
  }

  toggleRole(roleId: number, checked: boolean): void {
    if (checked) {
      if (!this.selectedRoleIds.includes(roleId)) {
        this.selectedRoleIds.push(roleId);
      }
    } else {
      this.selectedRoleIds =
        this.selectedRoleIds.filter(id => id !== roleId);
    }
  }

  save(): void {
    this.dialogRef.close(this.selectedRoleIds);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}


// -----------------------------
// ROLE MANAGEMENT PAGE
// -----------------------------
@Component({
  selector: 'app-role-management',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule
  ],
  templateUrl: './role-management.html',
  styleUrl: './role-management.css'
})
export class RoleManagementComponent implements OnInit {

  users: UserRole[] = [];
  roles: Role[] = [];

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  constructor(
    private roleService: RoleManagementService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadRoles();
  }

  loadUsers(): void {
    this.loading = true;

    this.roleService.getUsers().subscribe({
      next: users => {
        this.users = users;
        this.loading = false;
      },
      error: error => {
        this.errorMessage = 'Unable to load users.';
        this.loading = false;
        console.error(error);
      }
    });
  }

  loadRoles(): void {
    this.roleService.getRoles().subscribe({
      next: roles => {
        this.roles = roles;
      },
      error: error => {
        this.errorMessage = 'Unable to load roles.';
        console.error(error);
      }
    });
  }

  // OPEN POPUP
  editUser(user: UserRole): void {

    this.errorMessage = '';
    this.successMessage = '';

    const dialogRef = this.dialog.open(RoleEditorDialogComponent, {
      width: '450px',
      maxWidth: '95vw',
      data: {
        user: user,
        roles: this.roles,
        selectedRoleIds: user.roles.map(role => role.id)
      }
    });

    dialogRef.afterClosed().subscribe(roleIds => {

      if (roleIds !== undefined) {
        this.saveRoles(user, roleIds);
      }

    });
  }

  // SAVE CHANGES
  saveRoles(user: UserRole, roleIds: number[]): void {

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.roleService.updateUserRoles(
      user.id,
      roleIds
    ).subscribe({

      next: () => {
        this.saving = false;
        this.successMessage = 'Roles updated successfully.';
        this.loadUsers();
      },

      error: error => {
        this.saving = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to update roles.';

        console.error(error);
      }
    });
  }
}
