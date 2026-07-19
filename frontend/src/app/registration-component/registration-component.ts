import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../services/user-service';
import { FormsModule, NgModel } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { User } from '../models/user';
import { firstValueFrom } from 'rxjs';
import { SportTrainerService } from '../services/sport-trainer-service';

@Component({
  selector: 'app-registration-component',
  imports: [FormsModule, RouterLink],
  templateUrl: './registration-component.html',
  styleUrl: './registration-component.css',
})



export class RegistrationComponent implements OnInit{

  msg: string = "";
  user: User = new User();

  userService = inject(UserService)
  stService = inject(SportTrainerService)

  //"kosarka", "fudbal", "tenis", "plivanje", "trcanje", "odbojka", "rukomet", "gimnastika", "atletika"
  sports: string[] = [];

  selectedFile: File | null = null;
  imagePreview: string | null = null;
  avatar = false;
  avatarUrl = `https://api.dicebear.com/9.x/avataaars/svg?seed=${this.user.username}`;

  
  ngOnInit(): void {
    localStorage.removeItem("user");
    this.stService.getSports().subscribe((sports)=>{
      for (let s of sports){
        this.sports.push(s.name)
      }
    })
  }

  imageSelected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    this.selectedFile = input.files[0];

    const reader = new FileReader();

    reader.onload = () => {
      this.imagePreview = reader.result as string;
      this.user.image = this.imagePreview;
    };

    reader.readAsDataURL(this.selectedFile);
  }
  
  async generate_avatar(){
    this.avatar = true;
    const randomSeed = Math.random().toString(36).substring(2);

    this.avatarUrl= `https://api.dicebear.com/9.x/avataaars/png?seed=${randomSeed}`;
    const response = await fetch(this.avatarUrl);
    const blob = await response.blob();

    const reader = new FileReader();

    reader.onload = () => {
      this.imagePreview = reader.result as string;
      this.user.image = this.imagePreview;
    };

    reader.readAsDataURL(blob);
  }

  cancel_avatar(){
    this.avatar = false;
    this.imagePreview = ""
  }

  async load_default_image(){
    const response = await fetch('default_icon.png');
    const blob = await response.blob();

    const imageBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        resolve(reader.result as string);
      };

      reader.onerror = () => {
        reject(reader.error);
      };

      reader.readAsDataURL(blob);
    });

    this.user.image = imageBase64;

    console.log("image ", this.user.image);

  }

  async register() {
    if (this.user.username == "" || this.user.password == "" || this.user.type == "" || this.user.name == "" || this.user.lastname == "" || this.user.email == "" || this.user.phone == "") {
      this.msg = "Sva polja su obavezna"
      return;
    }

    //proveri format lozinke
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*\W)[A-Za-z][A-Za-z\d\W_]{7,11}$/;
    if (!this.user.password.match(passwordRegex)) {
      this.msg = "Lozinka mora da sadrzi bar jedno veliko slovo, bar jedan broj, bar jedan specijalni karakter i da bude duzine izmedju 8 i 12 karaktera"
      return;
    }

    //prvo proveri da li je username jedinstveno
    let res = await firstValueFrom(
    this.userService.getUserByUsername(this.user.username));
    
    if (res) {
      this.msg = "Korisnicko ime je zauzeto"
      return;
    }

    //pa proveri da li je email jedinstven
    res = await firstValueFrom(this.userService.getUserByEmail(this.user.email));
    if (res) {
      this.msg = "Email je zauzet"
      return;
    }

    //ako je zaposleni, proveri da li postoji prostor i koliko ima u njemu zaposlenih
    if (this.user.type === "zaposleni") {

    }

    //ako nema slike, dodaj default
    if (this.imagePreview == null){
      await this.load_default_image();
      console.log('image ', this.user.image)
    }

    this.user.favorite_sports = this.selectedSports;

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

