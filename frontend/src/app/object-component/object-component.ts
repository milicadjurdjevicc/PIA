import { Component, inject, OnInit} from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { Facility } from '../models/facility';
import { FormsModule } from '@angular/forms';
import { FacilityService } from '../services/facility-service';
import { firstValueFrom } from 'rxjs';
import { Resource } from "../models/resource"

@Component({
  selector: 'app-object-component',
  imports: [FormsModule],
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

  router = inject(Router)
  facilityService = inject(FacilityService)

  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    this.object = JSON.parse(localStorage.getItem('object')||'null');
    
    if (this.object){
      this.object = await firstValueFrom(this.facilityService.find(this.object.pib))
      this.likes = this.object.likes.filter(l=>l.positive).length
      this.dislikes = this.object.likes.filter(l=>!l.positive).length
    }
    this.resources = await firstValueFrom(this.facilityService.getResources(this.object!.pib))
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


    this.new_resource.facility = this.object!.pib
    if (this.new_resource.type === "teren") this.new_resource.open = true
    else this.new_resource.open = false


    this.msg = await firstValueFrom(this.facilityService.insertResource(this.new_resource))
    if (this.msg === "OK"){
      this.ngOnInit()
    } 
  }

}
