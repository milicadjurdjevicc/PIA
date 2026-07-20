import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user-service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-change-password-component',
  imports: [FormsModule],
  templateUrl: './change-password-component.html',
  styleUrl: './change-password-component.css',
})
export class ChangePasswordComponent implements OnInit {

  timestamp: number = 0;
  valid = true
  user: User | null = null;
  msg = ""

  new_password = "";

  userService = inject(UserService);
  router = inject(Router);

  check_timestamp(){
    const current_time = new Date().getTime();
    const time_difference = current_time - this.timestamp;
    const minutes_difference = time_difference / (1000 * 60);
    console.log("Minutes difference:", minutes_difference);
    if (minutes_difference > 30) {
      this.msg = "Isteklo je vreme vazenja zahteva za menjanjem lozinke"
      this.valid = false;
      this.ngOnInit()
    }
  }

  ngOnInit() {
    const timestamp = localStorage.getItem("forgottenPasswordTimestamp");
    if (timestamp) {
      this.timestamp = JSON.parse(timestamp);
    }

    this.check_timestamp();
    this.user = JSON.parse(localStorage.getItem("forgottenPasswordUser") || "null");

    let user = JSON.parse(localStorage.getItem("user") || "null");
    if (user){
      this.router.navigate(["/"])
    }
    
  }

  async change_password() {

    this.check_timestamp();
    if (!this.valid) {
      this.msg = "Vreme za promenu lozinke je isteklo!";
      this.router.navigate(['/forgot-password']);
      return;
    }
    if (this.new_password == "") {
      this.msg = "Morate uneti novu lozinku!";
      return;
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*\W)[A-Za-z][A-Za-z\d\W_]{7,11}$/;
    if (!this.new_password.match(passwordRegex)) {
      this.msg = "Lozinka mora da sadrzi bar jedno veliko slovo, bar jedan broj, bar jedan specijalni karakter i da bude duzine izmedju 8 i 12 karaktera"
      return;
    }

    this.user!.password = this.new_password;
    let res = await firstValueFrom(this.userService.update_user(this.user!))
    if (res === "Success") {
      this.msg = "Uspesno ste promenili lozinku!";
    }
    else {
      this.msg = "Doslo je do greske!";
    }
  }

}
