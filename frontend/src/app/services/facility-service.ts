import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Facility } from '../models/facility';
import { User } from '../models/user';
import { Resource } from '../models/resource';

@Injectable({
  providedIn: 'root',
})
export class FacilityService {
  
  uri = 'http://localhost:4000/facilities';

  private http = inject(HttpClient)

  find(pib: number){
    let data = {
      pib: pib
    }
    return this.http.post<Facility>(`${this.uri}/exist`,data)
  }

  update(facility: Facility){
    return this.http.post<Facility>(`${this.uri}/update`, facility)
  }

  insert(facility: Facility, user:User){
    console.log(facility)
    let data = {
      facility: facility,
      user: user
    }
    return this.http.post<string>(`${this.uri}/insert`,data)
  }

  getApproved(){
    return this.http.get<Facility[]>(`${this.uri}/getAll`)
  }

  getUnapproved(){
    return this.http.get<Facility[]>(`${this.uri}/getUnapproved`)
  }

  getByMB(mb: String){
    let data = {
      mb: mb
    }
    return this.http.post<Facility>(`${this.uri}/getByMB`, data)
  }

  getForEmployee(username: string){
    let data = {
      username: username
    }
    return this.http.post<Facility[]>(`${this.uri}/getForEmployee`, data)
  }

  getResources(pib: number){
    let data = {
      pib: pib
    }
    return this.http.post<Resource[]>(`${this.uri}/getResources`, data)
  }

  insertResource(resource: Resource){
    return this.http.post<string>(`${this.uri}/insertResource`, resource)
  }

}
