import { AfterViewInit, Component, inject, OnDestroy, OnInit } from '@angular/core';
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
export class ObjectComponent implements OnInit, AfterViewInit, OnDestroy {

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
  can_like = false
  new_comment = ""
  comments: Comment[] = []
  private map: L.Map | null = null
  page = "object"
  image_preview: string[] = []

  router = inject(Router)
  facilityService = inject(FacilityService)
  stService = inject(SportTrainerService)
  reservationService = inject(ReservationService)

  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    this.object = JSON.parse(localStorage.getItem('object')||'null');
    localStorage.removeItem('trainer');
    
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
      this.can_like = false
      return
    }
    let reservations = await firstValueFrom(this.reservationService.getForUser(this.user.username))
    reservations = reservations.filter(r=> r.facility.pib === this.object!.pib && r.status === "potvrdjena")
    let numOfReservations = reservations.length
    let numOfComments = this.object!.comments.filter(c=>c.username === this.user!.username).length
    if (numOfReservations > numOfComments) this.can_comment = true
    if (numOfReservations >0) this.can_like = true
    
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
    this.adding = false
    this.new_resource = new Resource()
    this.selected_sports = []
    this.image_preview = []
  }

  toggle_adding(){
    this.adding = !this.adding
    this.new_resource = new Resource()
  }

  async save_resource(){
    if (this.new_resource.name === "" || this.new_resource.type === "" || this.new_resource.description === ""){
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
      this.adding = false
      this.new_resource = new Resource()
      this.selected_sports = []
      this.image_preview = []
    } 
  }

  ngAfterViewInit() {
    this.initializeMap()
  }

  ngOnDestroy() {
    this.destroyMap()
  }

  private initializeMap() {
    if (!this.user || this.user.type !== "athlete" || !this.object || this.page !== "object") return

    const mapElement = document.getElementById('map')
    if (!mapElement) return

    this.destroyMap()

    let lat = parseFloat(this.object!.location[0])
    let lon = parseFloat(this.object!.location[1])
    this.map = L.map(mapElement).setView(
      [lat, lon],
      16
    );

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    L.marker([
      lat,
      lon
    ])
      .addTo(this.map)
      .bindPopup(this.object!.name)
      .openPopup();
  }

  private destroyMap() {
    if (this.map) {
      this.map.remove()
      this.map = null
    }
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
    let reservations = await firstValueFrom(this.reservationService.getForUser(this.user!.username))
    reservations = reservations.filter(r=> r.facility.pib === this.object!.pib && r.status === "potvrdjena")
    let numOfReservations = reservations.length
    let numOfComments = this.object!.comments.filter(c=>c.username === this.user!.username).length
    if (numOfReservations > numOfComments) this.can_comment = true
    else this.can_comment = false

  }

  change_page(page: string){
    if (page !== "object") {
      this.destroyMap()
    }

    this.page = page

    if (page === "object") {
      setTimeout(() => this.initializeMap())
    }
  }

  image_selected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const selected_files = Array.from(input.files);

    for (const file of selected_files) {
      const reader = new FileReader();

      reader.onload = () => {
        this.image_preview.push(reader.result as string);
      };

      reader.readAsDataURL(file);
    }

    this.new_resource.gallery = this.image_preview;
  }

}
