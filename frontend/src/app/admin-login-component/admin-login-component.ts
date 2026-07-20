import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user-service';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-admin-login-component',
  imports: [FormsModule],
  templateUrl: './admin-login-component.html',
  styleUrl: './admin-login-component.css',
})
export class AdminLoginComponent implements OnInit{

  username: string = "";
  password: string = "" ;
  type: string = "admin";
  msg: string = "";

  ngOnInit(): void {
    localStorage.removeItem("user");
  }

  userService = inject(UserService);
  router = inject(Router);

  async login() {
    let user = await firstValueFrom(this.userService.login(this.username, this.password,this.type))
    if (!user) {
      this.msg = 'Losi podaci';
    }
    else {
      this.router.navigate(['/admin-user']);
      localStorage.setItem("user", JSON.stringify(user));
    }
  }

}
