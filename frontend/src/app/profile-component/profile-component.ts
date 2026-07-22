import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router} from '@angular/router';
import { Facility } from '../models/facility';
import { FacilityService } from '../services/facility-service';
import { firstValueFrom, map } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { Sport } from '../models/sport';
import { SportTrainerService } from '../services/sport-trainer-service';

@Component({
  selector: 'app-profile-component',
  imports: [FormsModule],
  templateUrl: './profile-component.html',
  styleUrl: './profile-component.css',
})
export class ProfileComponent implements OnInit {

  user: User | null= null;
  owned_objects: Facility[] = []
  insert = false;
  json = false
  new_object: Facility = new Facility()
  msg = ""
  sports: string[] = []

  facilityService = inject(FacilityService)
  router = inject(Router)
  stService = inject(SportTrainerService)

  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user){
      this.router.navigate(["/"])
      return 
    }
    this.owned_objects = await firstValueFrom(this.facilityService.getForEmployee(this.user!.username))
    console.log(this.owned_objects)
    let sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  show_object(object: Facility){
    localStorage.setItem("object", JSON.stringify(object));
    this.router.navigate(['object'])

  }

  toggle_insert(){
    this.insert = !this.insert
    this.new_object = new Facility()
  }

  toggle_json(){
    this.json = !this.json
    this.new_object = new Facility()
  }

  async save(){

    this.msg = ""

    //prvo proveri sve sto je upisano
    if (this.new_object.address == "" || this.new_object.city == "" || this.new_object.description == "" || this.new_object.mb == "" || this.new_object.pib == 0 || this.new_object.name == ""){
      this.msg = "sva polja su obavezna"
      return
    }

    this.msg = await firstValueFrom(this.facilityService.insert(this.new_object, this.user!))

  }

  save_json(){

  }

  async file_selected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    try {
      const text = await file.text();

      const object = JSON.parse(text);

      console.log(object);

      // slanje backendu
      let facility = await firstValueFrom(this.facilityService.insert(object, this.user!))

    } catch (err) {
      console.log("JSON fajl nije validan", err);
    }
  }

}
