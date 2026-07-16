import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user-service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-change-password-component',
  imports: [FormsModule,RouterLink],
  templateUrl: './change-password-component.html',
  styleUrl: './change-password-component.css',
})
export class ChangePasswordComponent implements OnInit {

  timestamp: number = 0;
  valid = true
  user: User | null = null;

  new_password = "";

  userService = inject(UserService);
  router = inject(Router);

  checkTimestamp(){
    const currentTime = new Date().getTime();
    const timeDifference = currentTime - this.timestamp;
    const minutesDifference = timeDifference / (1000 * 60);
    console.log("Minutes difference:", minutesDifference);
    if (minutesDifference > 1) {
      this.valid = false;
      this.ngOnInit
    }
  }

  ngOnInit() {
    const timestamp = localStorage.getItem("forgottenPasswordTimestamp");
    if (timestamp) {
      this.timestamp = JSON.parse(timestamp);
    }

    this.checkTimestamp();
    this.user = JSON.parse(localStorage.getItem("forgottenPasswordUser") || "null");
    
  }

  changePassword() {

    this.checkTimestamp();
    if (!this.valid) {
      alert("Vreme za promenu lozinke je isteklo!");
      this.router.navigate(['/forgot-password']);
      return;
    }
    if (this.new_password == "") {
      alert("Morate uneti novu lozinku!");
      return;
    }

    // TODO: proveri format lozinke !!!


    this.user!.password = this.new_password;
    this.userService.updateUser(this.user!).subscribe((res) => {
      if (res === "Success") {
        alert("Uspesno ste promenili lozinku!");
      }
      else {
        alert("Doslo je do greske!");
      }
      this.router.navigate(['/login']);
    });
  }

}
