import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user-service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-change-password-component',
  imports: [FormsModule, RouterLink],
  templateUrl: './change-password-component.html',
  styleUrl: './change-password-component.css',
})
export class ChangePasswordComponent implements OnInit {

  valid = false;
  checking = true;
  username = "";
  msg = "";
  new_password = "";
  token = "";

  userService = inject(UserService);
  route = inject(ActivatedRoute);
  router = inject(Router);

  async ngOnInit() {
    if (localStorage.getItem("user")) {
      this.router.navigate(["/"]);
      return;
    }

    this.token = this.route.snapshot.paramMap.get("token") ?? "";

    if (!this.token) {
      this.checking = false;
      this.msg = "Link za promenu lozinke nije validan.";
      return;
    }

    try {
      const response = await firstValueFrom(
        this.userService.validate_password_reset_token(this.token)
      );
      this.valid = response.valid;
      this.username = response.username ?? "";
      this.msg = response.valid ? "" : "Link je nevažeći ili je istekao.";
    } catch {
      this.valid = false;
      this.msg = "Link je nevažeći ili je istekao.";
    } finally {
      this.checking = false;
    }
  }

  async change_password() {
    this.msg = "";

    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*\W)[A-Za-z][A-Za-z\d\W_]{7,11}$/;
    if (!passwordRegex.test(this.new_password)) {
      this.msg = "Lozinka mora počinjati slovom, imati 8–12 karaktera, veliko slovo, broj i specijalni karakter.";
      return;
    }

    try {
      const response = await firstValueFrom(
        this.userService.reset_password(this.token, this.new_password)
      );

      if (response === "Success") {
        alert("Uspešno ste promenili lozinku.");
        this.router.navigate(["/login"]);
        return;
      }

      this.msg = "Promena lozinke nije uspela.";
    } catch {
      this.valid = false;
      this.msg = "Link je nevažeći, istekao je ili je već iskorišćen.";
    }
  }
}
