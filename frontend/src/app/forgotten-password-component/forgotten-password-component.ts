import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user-service';
import { User } from '../models/user';
import { firstValueFrom } from 'rxjs';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgotten-password-component',
  imports: [FormsModule, RouterLink],
  templateUrl: './forgotten-password-component.html',
  styleUrl: './forgotten-password-component.css',
})
export class ForgottenPasswordComponent implements OnInit{

  email: string = "";
  username: string = "";
  type: string = "";
  msg = ""

  sent = false;
  user: User | null = null;
  way = "username"

  userService = inject(UserService);
  router = inject(Router)

  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem("user")||"null")
    if (this.user){
      this.router.navigate(["/"])
    }
  }

  async send_request() {
    if (this.email == "" && this.username == "" || this.type == "") {
      this.msg = "Morate popuniti sva polja!";
      return;
    }

    if (this.email !== "") {
      this.user = await firstValueFrom(this.userService.get_user_by_email(this.email))
      if (this.user) localStorage.setItem("forgottenPasswordUser", JSON.stringify(this.user));
      else{
        this.msg = "nepostojeci korisnik"
        return
      }
    }
    else{
      this.user = await firstValueFrom(this.userService.get_user_by_username(this.username))
      if (this.user) localStorage.setItem("forgottenPasswordUser", JSON.stringify(this.user));
      else{
        this.msg = "nepostojeci korisnik"
        return
      }
    }

    let timestamp = new Date().getTime();
    localStorage.setItem("forgottenPasswordTimestamp", JSON.stringify(timestamp));
    this.sent = true;

  }

  edit(){
    this.router.navigate(["/change-password"])
  }

}
