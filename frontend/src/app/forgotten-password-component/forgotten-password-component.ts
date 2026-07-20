import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user-service';
import { User } from '../models/user';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-forgotten-password-component',
  imports: [FormsModule, RouterLink],
  templateUrl: './forgotten-password-component.html',
  styleUrl: './forgotten-password-component.css',
})
export class ForgottenPasswordComponent {

  email: string = "";
  username: string = "";
  type: string = "";
  msg = ""

  sent = false;
  user: User | null = null;

  userService = inject(UserService);

  async send_request() {
    if (this.email == "" && this.username == "" || this.type == "") {
      this.msg = "Morate popuniti sva polja!";
      return;
    }

    let timestamp = new Date().getTime();
    localStorage.setItem("forgottenPasswordTimestamp", JSON.stringify(timestamp));
    this.sent = true;

    if (this.email != "") {
      this.user = await firstValueFrom(this.userService.get_user_by_username(this.email))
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

  }

}
