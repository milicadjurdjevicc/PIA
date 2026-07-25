import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-header-component',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header-component.html',
  styleUrl: './header-component.css',
})
export class HeaderComponent implements OnInit {

  user: User | null= null;
  router = inject(Router)

  // private readonly publicRoutes = ['/', '/login', '/register', '/forgot-password', '/change-password', '/admin-login'];

  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    const currentRoute = this.router.url;

    // if (!this.user && !this.publicRoutes.includes(currentRoute)) {
    //   this.router.navigate(['/']);
    // }
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

}
