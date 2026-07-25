import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../services/user-service';
import { Facility } from '../models/facility';
import { User } from '../models/user';
import { FacilityService } from '../services/facility-service';
import { firstValueFrom } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { SportTrainerService } from '../services/sport-trainer-service';
import { Router } from '@angular/router';
import { ReservationService } from '../services/reservation-service';
import { Reservation } from '../models/reservation';
import { Promotion } from '../models/promotion';
import { CatalogService } from '../services/catalog-service';
import { DatePipe } from '@angular/common';
import bcrypt from "bcryptjs";

@Component({
  selector: 'app-start-component',
  imports: [FormsModule, DatePipe],
  templateUrl: './start-component.html',
  styleUrl: './start-component.css',
})
export class StartComponent implements OnInit{

  userService = inject(UserService)
  facilityService = inject(FacilityService)
  reservationService = inject(ReservationService)
  stService = inject(SportTrainerService)
  router = inject(Router)
  catalogService = inject(CatalogService)

  facilities: Facility [] = []
  liked_facilities: Facility[] = []
  all_facilities: Facility[]=[]
  user: User | null = null

  cities: string[] = []
  sports: string[] = []
  promotions: Promotion[] = []

  sorting = [1, 1, 1]

  search_text = ""
  selected_cities: string[] = []
  selected_sport = ""
  type = ""
  free = false

  async ngOnInit(){

    let pass = await bcrypt.hash("123", 12);
    console.log(pass)
    this.facilities = await firstValueFrom(this.facilityService.getApproved())
    this.all_facilities = this.facilities
    
    this.liked_facilities = this.all_facilities.map(f => ({
      ...f,
      likes: f.likes.filter(like => like.positive)
    }));
    this.liked_facilities.sort((a, b)=> {return b.likes.length - a.likes.length})
    this.liked_facilities = this.liked_facilities.slice(0, 3)
    
    for (let f of this.all_facilities){
      if (!this.cities.includes(f.city)) this.cities.push(f.city)
    }

    let sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }

    this.user = JSON.parse(localStorage.getItem("user") || "null")

    this.promotions = await firstValueFrom(this.catalogService.getPromotions())
    this.promotions = this.promotions.filter(p=> new Date(p.valid_from) <= new Date() && new Date(p.valid_to) >= new Date())
    this.promotions = this.promotions.slice(0, 3)
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  select_city(city:string){
    if (this.selected_cities.includes(city)){
      this.selected_cities = this.selected_cities.filter(c => c!== city)
    }
    else{
      this.selected_cities.push(city)
    }
  }

  async search(){
    this.facilities = this.all_facilities
    let filters = {
      sport: this.selected_sport,
      type: this.type,
      free: this.free
    }
    localStorage.setItem("filters", JSON.stringify(filters))
    if (this.search_text){
      this.facilities = this.facilities.filter(f=> f.name.toLowerCase().includes(this.search_text.toLowerCase()))
    }
    if (this.selected_cities.length>0){
      this.facilities = this.facilities.filter(f=>this.selected_cities.includes(f.city))
    }
    if (this.selected_sport){
      this.facilities = this.facilities.filter(f=>f.sports.includes(this.selected_sport))
    }
    if (this.type){
      if (this.type === "open"){
        this.facilities = this.facilities.filter(facility => facility.resources.some(resource => resource.open === true));
      }
      else {
        this.facilities = this.facilities.filter(facility => facility.resources.some(resource => resource.open === false));
      }
    }
    if (this.free){
      this.facilities = await this.filterFacilitiesWithFreeSlotsToday(this.facilities)
    }

  }

  details(facility: Facility){
    localStorage.setItem("object", JSON.stringify(facility))
    this.router.navigate(["/object"])
  }

  sort(index: number){
    switch(index){
      case(0):{
        this.facilities.sort((a, b) => {return a.name.localeCompare(b.name)*this.sorting[index]})
        break
      }
      case(1):{
        this.facilities.sort((a, b) => {return a.city.localeCompare(b.city)*this.sorting[index]})
        break
      }
      case(2):{
        this.facilities.sort((a, b) => {return (a.sports.length - b.sports.length)*this.sorting[index]})
        break
      }
    }
    this.sorting[index] *= -1
  }

  async filterFacilitiesWithFreeSlotsToday(facilities: Facility[]) {
    const today = new Date()
    const todayKey = this.formatDateKey(today)

    const filtered = await Promise.all(facilities.map(async (facility) => {
      const resources = facility.resources ?? []

      for (const resource of resources) {
        const reservations = await firstValueFrom(this.reservationService.getForFacilityAndCourt(facility.pib, resource.name))
          .catch(() => []) as Reservation[]

        if (this.resourceHasFreeSlotToday(reservations, facility, todayKey)) {
          return facility
        }
      }

      return null
    }))

    return filtered.filter((facility): facility is Facility => facility !== null)
  }

  resourceHasFreeSlotToday(reservations: Reservation[], facility: Facility, todayKey: string) {
    const workingStart = facility.working_hours[0]
    const workingEnd = facility.working_hours[1]

    for (let hour = workingStart; hour < workingEnd; hour++) {
      const slotTaken = reservations.some((reservation) => this.slotOccupiesHour(reservation, todayKey, hour))
      if (!slotTaken) {
        return true
      }
    }

    return false
  }

  slotOccupiesHour(reservation: Reservation, todayKey: string, hour: number) {
    const start = new Date(reservation.date)
    if (this.formatDateKey(start) !== todayKey) {
      return false
    }

    const duration = Math.max(1, Number(reservation.duration) || 1)
    const reservationStartHour = start.getHours()
    const reservationEndHour = reservationStartHour + duration

    return hour >= reservationStartHour && hour < reservationEndHour
  }

  formatDateKey(date: Date) {
    const year = date.getFullYear()
    const month = `${date.getMonth() + 1}`.padStart(2, '0')
    const day = `${date.getDate()}`.padStart(2, '0')
    return `${year}-${month}-${day}`
  }


}
