import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../services/user-service';
import { FormsModule } from '@angular/forms';
import { User } from '../models/user';
import { firstValueFrom } from 'rxjs';
import { SportTrainerService } from '../services/sport-trainer-service';
import { Facility } from '../models/facility';
import { FacilityService } from '../services/facility-service';
import { createAvatar } from '@dicebear/core';
import { avataaars } from '@dicebear/collection';

@Component({
  selector: 'app-registration-component',
  imports: [FormsModule],
  templateUrl: './registration-component.html',
  styleUrl: './registration-component.css',
})



export class RegistrationComponent implements OnInit{

  msg: string = "";
  user: User = new User();

  userService = inject(UserService)
  stService = inject(SportTrainerService)
  facilityService = inject(FacilityService)

  sports: string[] = [];

  selected_file: File | null = null;
  image_preview: string | null = null;
  avatar = false;
  
  selected_sports: string[] = [];

  object: Facility = new Facility()

  
  async ngOnInit(){
    localStorage.removeItem("user");
    let sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }
  }

  image_selected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    this.selected_file = input.files[0];

    const reader = new FileReader();

    reader.onload = () => {
      this.image_preview = reader.result as string;
      this.user.image = this.image_preview;
    };

    reader.readAsDataURL(this.selected_file);
  }
  
  generate_avatar() {
    this.avatar = true;

    let old = this.image_preview

    let randomSeed = Math.random().toString(36).substring(2);
    console.log(randomSeed)

    let avatar = createAvatar(avataaars, {
      seed: randomSeed
    });

    this.image_preview = avatar.toDataUri();
    console.log(this.image_preview === old)
    this.user.image = this.image_preview;
  }

  cancel_avatar(){
    this.avatar = false;
    this.image_preview = ""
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
    this.msg = ""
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
    let res = await firstValueFrom(this.userService.get_user_by_username(this.user.username));
    if (res) {
      this.msg = "Korisnicko ime je zauzeto"
      return;
    }

    //pa proveri da li je email jedinstven
    res = await firstValueFrom(this.userService.get_user_by_email(this.user.email));
    if (res) {
      this.msg = "Email je zauzet"
      return;
    }

    //ako nema slike, dodaj default
    if (this.image_preview == null){
      await this.load_default_image();
      console.log('image ', this.user.image)
    }

    this.user.favorite_sports = this.selected_sports;

        //ako je zaposleni, proveri da li postoji prostor i koliko ima u njemu zaposlenih
    if (this.user.type === "employee") {

      //proveri ispravnost svih podataka
      if (this.object.name == "" || this.object.address == ""  || this.object.mb == "" || this.object.pib == 0 || this.object.city === "") {
        this.msg = "Sva polja vezana za objekat su obavezna"
        return
      }

      if (this.object.pib >= 10**9 || this.object.pib < 10**8){
        this.msg = "PIB mora biti devetocifreni broj koji ne pocinje sa 0"
        console.log(10**8)
        console.log(this.object.pib)
        console.log(10**9)
        return
      }

      let mb_regex = /^\d{8}$/;
      if (!mb_regex.test(this.object.mb)){
        this.msg = "Maticni broj objekta se mora sastojati iz 8 cifara"
        return
      }
      //proveri da li postoji objekat sa tim pibom i kome odgovaraju svi podaci

      let facility = await firstValueFrom(this.facilityService.find(this.object.pib))


      //ako postoji, proveri da li ima oba radnika, i ako ima ne moze da se registuje novi
      if (facility){
        if (facility.address != this.object.address || facility.location != this.object.location || facility.mb != this.object.mb || facility.city != this.object.city){
          this.msg = "Uneti podaci nisu dobri za objekat koji vec postoji sa zadatim PIB-om"
          return
        }
        if (facility.employee1){
          if (facility.employee2){
            this.msg = "Ovaj objekat vec ima dva zaposlena"
            return
          }
          facility.employee2 = this.user.username
          facility = await firstValueFrom(this.facilityService.update(facility));
        }
        else{
          facility.employee1 = this.user.username
          facility = await firstValueFrom(this.facilityService.update(facility));
        }
        
      }

      //ako ne postoji, ovako se pravi
      else{
        //prvo proveri da li je maticni broj jedinstven
        let facility = await firstValueFrom(this.facilityService.getByMB(this.object.mb));
        if (facility){
          this.msg = "Maticni broj firme mora biti jedinstven"
          return
        }

        //nadji lokaciju
        const location = this.object.address + ", " + this.object.city;

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`
        );

        const data = await response.json();

        if (data.length > 0) {
          const lat = data[0].lat;
          const lon = data[0].lon;

          this.object.location[0] = lat
          this.object.location[1] = lon
        }

        this.object.price = 1000
        this.msg = await firstValueFrom(this.facilityService.insert(this.object, this.user));
        if (this.msg!=="Uspesno ubacivanje") return
      }

    }

    let r = await firstValueFrom(this.userService.register(this.user))
    if (r === "Success") {
      this.msg = "Uspesno ste se registrovali"
      this.selected_sports = []
      this.user = new User()
    }
    else {
      this.msg = "Doslo je do greske"
    }

  }


  select_sport(sport: string) {

      if (this.selected_sports.includes(sport)) {
          this.selected_sports = this.selected_sports.filter(s => s !== sport);
      } else if (this.selected_sports.length < 5) {
          this.selected_sports.push(sport);
      }
      else{
        this.msg = "Mozete izabrati maksimalno 5 sportova";
      }

      console.log(this.selected_sports);
  }


}

