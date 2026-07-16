import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../services/user-service';

@Component({
  selector: 'app-admin-user-component',
  imports: [RouterLink],
  templateUrl: './admin-user-component.html',
  styleUrl: './admin-user-component.css',
})
export class AdminUserComponent implements OnInit {
  
  user: User | null = null;

  router = inject(Router);
  userService = inject(UserService);

  unapproved_users: User[] = [];
  approved_users: User[] = [];

  ngOnInit() {
    this.user = JSON.parse(localStorage.getItem("user") || "null");
    if (!this.user || this.user.type !== "admin") {
      this.router.navigate(["/"]);
    }

    this.userService.getUnapprovedUsers().subscribe((users) => {
      this.unapproved_users = users.filter((user) => user.type !== "admin");
      console.log("Unapproved users:", this.unapproved_users);
    });

    this.userService.getApprovedUsers().subscribe((users) => {
      this.approved_users = users.filter((user) => user.type !== "admin");
      console.log("Approved users:", this.approved_users);
    });
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  approveUser(username: string) {
    this.userService.approveUser(username).subscribe((response) => {
      console.log("User approved:", response);
      this.ngOnInit();
    });
  }

  rejectUser(username: string) {

  }

  updateUser(username: string) {

  }




}
