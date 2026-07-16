import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user-service';
import { User } from '../models/user';
import { RouterLink } from '@angular/router';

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

  sent = false;
  user: User | null = null;

  userService = inject(UserService);

  sendRequest() {
    if (this.email == "" && this.username == "" || this.type == "") {
      alert("Morate popuniti sva polja!");
      return;
    }

    let timestamp = new Date().getTime();
    localStorage.setItem("forgottenPasswordTimestamp", JSON.stringify(timestamp));
    this.sent = true;

    if (this.email != "") {
      this.userService.getUserByUsername(this.email).subscribe((data: any) => {
        this.user = data;
        localStorage.setItem("forgottenPasswordUser", JSON.stringify(this.user));
      });
    }
    else{
      this.userService.getUserByUsername(this.username).subscribe((data: any) => {
        this.user = data;
        localStorage.setItem("forgottenPasswordUser", JSON.stringify(this.user));
      });
    }

  }

}
