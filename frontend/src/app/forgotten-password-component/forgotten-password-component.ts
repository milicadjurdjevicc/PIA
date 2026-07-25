import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user-service';
import { firstValueFrom } from 'rxjs';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgotten-password-component',
  imports: [FormsModule, RouterLink],
  templateUrl: './forgotten-password-component.html',
  styleUrl: './forgotten-password-component.css',
})
export class ForgottenPasswordComponent implements OnInit {

  email = "";
  username = "";
  type = "";
  msg = "";
  sent = false;
  way = "username";
  resetLink = "";

  userService = inject(UserService);
  router = inject(Router);

  ngOnInit(): void {
    if (localStorage.getItem("user")) {
      this.router.navigate(["/"]);
    }
  }

  async send_request() {
    this.msg = "";
    this.sent = false;
    this.resetLink = "";

    const identifierMissing =
      (this.way === "username" && !this.username.trim()) ||
      (this.way === "email" && !this.email.trim());

    if (identifierMissing || !this.type) {
      this.msg = "Morate popuniti sva polja!";
      return;
    }

    try {
      const response = await firstValueFrom(
        this.userService.request_password_reset(
          this.way === "username" ? this.username.trim() : "",
          this.way === "email" ? this.email.trim() : "",
          this.type
        )
      );

      this.resetLink = `${window.location.origin}/change-password/${response.token}`;
      this.sent = true;
    } catch {
      this.msg = "Korisnik sa unetim podacima ne postoji.";
    }
  }
}
