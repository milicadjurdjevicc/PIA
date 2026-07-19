import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-object-component',
  imports: [RouterLink],
  templateUrl: './admin-object-component.html',
  styleUrl: './admin-object-component.css',
})
export class AdminObjectComponent implements OnInit{

  user:User  | null= null
  router = inject(Router)

  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem("user") || "null");
    if (!this.user || this.user.type !== "admin") {
      this.router.navigate(["/"]);
    }
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

}
