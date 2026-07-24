import { Component, inject, OnInit} from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { Facility } from '../models/facility';
import { FormsModule } from '@angular/forms';
import { FacilityService } from '../services/facility-service';
import { firstValueFrom } from 'rxjs';
import { Resource } from "../models/resource"
import * as L from 'leaflet';
import { AthleteCalendatComponent } from '../athlete-calendat-component/athlete-calendat-component';
import { SportTrainerService } from '../services/sport-trainer-service';
import { ReservationService } from '../services/reservation-service';
import { Comment } from '../models/comment';

@Component({
  selector: 'app-object-component',
  imports: [FormsModule, AthleteCalendatComponent],
  templateUrl: './object-component.html',
  styleUrl: './object-component.css',
})
export class ObjectComponent implements OnInit {

  user: User | null= null;
  object: Facility | null = null;
  resources: Resource[] = []
  adding = false
  new_resource: Resource = new Resource()
  msg = ""
  likes = 0
  dislikes = 0
  sports: string[] = []
  selected_sports: string[] = []
  is_banned = false

  can_comment = false
  can_like = true
  new_comment = ""
  comments: Comment[] = []

  router = inject(Router)
  facilityService = inject(FacilityService)
  stService = inject(SportTrainerService)
  reservationService = inject(ReservationService)

  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    this.object = JSON.parse(localStorage.getItem('object')||'null');
    
    if (this.object){
      this.object = await firstValueFrom(this.facilityService.find(this.object.pib))
      this.likes = this.object.likes.filter(l=>l.positive).length
      this.dislikes = this.object.likes.filter(l=>!l.positive).length
    }

    localStorage.removeItem('trainer');

    let sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }

    this.resources = await firstValueFrom(this.facilityService.getResources(this.object!.pib))

    if (this.user && this.user.type === "athlete"){
      let reservations = await firstValueFrom(this.reservationService.getForUser(this.user.username))
      reservations = reservations.filter(r=>r.facility.pib === this.object!.pib && r.status === "odbijena")
      this.is_banned = reservations.length >= this.object!.allowed_penalties
    }

    if (!this.user || this.user.type !== "athlete" ||!this.object) {
      this.can_comment = false
      return
    }
    let reservations = await firstValueFrom(this.reservationService.getForUser(this.user.username))
    reservations = reservations.filter(r=> r.facility.pib === this.object!.pib)
    let numOfReservations = reservations.length
    if (numOfReservations > 0) this.can_like = true
    let numOfComments = this.object!.comments.filter(c=>c.username === this.user!.username).length
    console.log(numOfReservations, " ", numOfComments)
    if (numOfReservations > numOfComments) this.can_comment = true
    
    this.comments = this.object!.comments.sort((a,b)=>new Date(b.date).getTime() - new Date(a.date).getTime())
    this.comments = this.comments.slice(0, 5)
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  async save(){
    await firstValueFrom(this.facilityService.update(this.object!))
    this.ngOnInit()
  }

  toggle_adding(){
    this.adding = !this.adding
    this.new_resource = new Resource()
  }

  async save_resource(){
    if (this.new_resource.name === "" || this.new_resource.type === "" || this.new_resource.description === ""){
      console.log(this.new_resource)
      this.msg = "Sva polja za element su obavezna"
      return
    }
    if (this.new_resource.capacity <= 0){
      this.msg = "Kapacitet elementa mora biti veci od 0"
      return
    }
    if (this.new_resource.description.length > 300){
      this.msg = "Opis elementa sme da ima najvise 300 karaktera"
      return
    }


    this.new_resource.sports = this.selected_sports
    this.new_resource.facility = this.object!.pib
    if (this.new_resource.type === "teren") this.new_resource.open = true
    else this.new_resource.open = false


    this.msg = await firstValueFrom(this.facilityService.insertResource(this.new_resource))
    if (this.msg === "OK"){
      this.ngOnInit()
    } 
  }

  ngAfterViewInit() {
    if (!this.user || this.user.type != "athlete") return
    console.log(this.object!.location)
    let lat = parseFloat(this.object!.location[0])
    let lon = parseFloat(this.object!.location[1])
    console.log(lat)
    console.log(lon)
    const map = L.map('map').setView(
      [lat, lon],
      16
    );

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    L.marker([
      lat,
      lon
    ])
      .addTo(map)
      .bindPopup(this.object!.name)
      .openPopup();
  }

  select_sport(sport: string) {

      if (this.selected_sports.includes(sport)) {
          this.selected_sports = this.selected_sports.filter(s => s !== sport);
      } else {
          this.selected_sports.push(sport);
      }

  }

  async like(vote: boolean = true){
    let like = {
      username: this.user!.username,
      positive: vote
    }

    let existing_like = this.object!.likes.find(l=>l.username === this.user!.username)
    if (existing_like){
      existing_like.positive = vote
    }
    else{
      this.object!.likes.push(like)
    }

    await firstValueFrom(this.facilityService.update(this.object!))


    this.ngOnInit()
  }

  async comment(){
    let comment = {
      username: this.user!.username,
      text: this.new_comment,
      date: new Date()
    }
    this.object!.comments.push(comment)
    this.new_comment = ""
    await firstValueFrom(this.facilityService.update(this.object!))
    this.ngOnInit()
  }

}
