/*
import { Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'app-admin',
  template: `
    <h1>Admin Page</h1>
    <p>If you see this, you HAVE permission 🎉</p>
  `
})
export class AdminComponent {}
*/

import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
//import { SidebarComponent } from '../../sidebar/sidebar';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    RouterOutlet
   // SidebarComponent
  ],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminComponent {
}