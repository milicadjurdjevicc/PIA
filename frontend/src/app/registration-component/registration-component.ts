import { Component, inject } from '@angular/core';
import { UserService } from '../services/user-service';
import { FormsModule, NgModel } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { User } from '../models/user';

@Component({
  selector: 'app-registration-component',
  imports: [FormsModule, RouterLink],
  templateUrl: './registration-component.html',
  styleUrl: './registration-component.css',
})
export class RegistrationComponent {

  msg: string = "";
  user: User = new User();

  userService = inject(UserService)

  sports = ["kosarka", "fudbal", "tenis", "plivanje", "trcanje", "odbojka", "rukomet", "gimnastika", "atletika"];
  

  register() {
    if (this.user.username == "" || this.user.password == "" || this.user.type == "" || this.user.name == "" || this.user.lastname == "" || this.user.email == "" || this.user.phone == "") {
      this.msg = "Sva polja su obavezna"
      return;
    }

    //proveri format lozinke

    //prvo proveri da li je username jedinstveno
    this.userService.getUserByUsername(this.user.username).subscribe((res) => {
      if (res) {
        this.msg = "Korisnicko ime je zauzeto"
        return;
      }
    })

    //pa proveri da li je email jedinstven
    this.userService.getUserByEmail(this.user.email).subscribe((res) => {
      if (res) {
        this.msg = "Email je zauzet"
        return;
      }
    });

    this.userService.register(this.user).subscribe((res) => {
      if (res === "Success") {
        this.msg = "Uspesno ste se registrovali"
      }
      else {
        this.msg = "Doslo je do greske"
      }
  });

  }

  selectedSports: string[] = [];


  selectSport(sport: string) {
      console.log("Klik:", sport);

      if (this.selectedSports.includes(sport)) {
          this.selectedSports = this.selectedSports.filter(s => s !== sport);
      } else if (this.selectedSports.length < 5) {
          this.selectedSports.push(sport);
      }
      else{
        alert("Mozete izabrati maksimalno 5 sportova");
      }

      console.log(this.selectedSports);
  }


}

