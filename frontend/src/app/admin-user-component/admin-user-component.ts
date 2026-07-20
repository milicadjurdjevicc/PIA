import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../services/user-service';
import { firstValueFrom } from 'rxjs';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-user-component',
  imports: [RouterLink, FormsModule],
  templateUrl: './admin-user-component.html',
  styleUrl: './admin-user-component.css',
})
export class AdminUserComponent implements OnInit {
  
  user: User | null = null;
  selected_user: User | null = null;
  unapproved_users: User[] = [];
  approved_users: User[] = [];

  router = inject(Router);
  userService = inject(UserService);


  async ngOnInit() {
    this.user = JSON.parse(localStorage.getItem("user") || "null");
    if (!this.user || this.user.type !== "admin") {
      this.router.navigate(["/"]);
    }

    let users = await firstValueFrom(this.userService.get_unapproved_users())
    this.unapproved_users = users.filter((user) => user.type !== "admin");

    users = await firstValueFrom(this.userService.get_approved_users())
    this.approved_users = users.filter((user) => user.type !== "admin");
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  async approve_user(user: User) {
    await firstValueFrom(this.userService.approve_user(user.username));
    this.ngOnInit();
  }

  async reject_user(user: User) {
    await firstValueFrom(this.userService.delete_user(user))
    this.ngOnInit()
  }

  async update_user(user:User) {
    await firstValueFrom(this.userService.update_user(user));
    this.ngOnInit()
  }

  select_user(user:User){
    this.selected_user = user
  }


}
