import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router } from '@angular/router';
import { Ad } from '../models/ad';
import { AdService } from '../services/ad-service';
import { firstValueFrom } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { SportTrainerService } from '../services/sport-trainer-service';

@Component({
  selector: 'app-ad-component',
  imports: [ FormsModule],
  templateUrl: './ad-component.html',
  styleUrl: './ad-component.css',
})
export class AdComponent implements OnInit {

  user: User | null= null;
  router = inject(Router)
  adService = inject(AdService)
  stService = inject(SportTrainerService)

  msg = ""
  time_from = 0
  time_to = 0
  date = ""

  ads: Ad[] = []
  new_ad: Ad = new Ad()
  selected_ad : Ad | null = null
  sports: string[] = []


  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user || this.user.type !== "athlete"){
      this.router.navigate(["/"])
      return
    }

    this.ads = await firstValueFrom(this.adService.getAds())

    let sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  async save_ad(){
    if (this.new_ad.sport === "" || this.new_ad.city === "" || this.date === ""){
      this.msg = "Sva polja moraju biti popunjena"
      return
    }
    if (this.new_ad.remaining_number <= 0){
      this.msg = "Trazeni broj igraca mora biti veci od 0"
      return
    }
    if (this.time_from < 0 || this.time_from > 23 || this.time_to < 0 || this.time_to > 23 || this.time_from >= this.time_to){
      this.msg = "Neispravno vreme"
      return
    }
    this.new_ad.date = new Date(this.date)
    this.new_ad.date.setHours(this.time_from)
    this.new_ad.duration = this.time_to - this.time_from
    this.new_ad.owner = this.user!.username
    this.msg = await firstValueFrom(this.adService.insert(this.new_ad))
    this.new_ad = new Ad()
    this.date = ""
    this.time_from = 0
    this.time_to = 0
    this.ads = await firstValueFrom(this.adService.getAds())
  }

  format_start_to_end(ad: Ad): string {
    let start = new Date(ad.date);

    let end = new Date(start);
    end.setHours(end.getHours() + ad.duration);

    let formatDateTime = (date: Date): string => {
      return date.toLocaleString("sr-RS", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
    };

    return `${formatDateTime(start)} - ${formatDateTime(end)}`;
  }

  async close(ad: Ad){
    ad.active = false
    await firstValueFrom(this.adService.update(ad))
    this.ads = await firstValueFrom(this.adService.getAds())
  }

  async apply(ad: Ad){
    let applicant = {
      user: this.user!.username,
      status: "cekanje"
    }
    ad.applicants.push(applicant)
    await firstValueFrom(this.adService.update(ad))
    this.ads = await firstValueFrom(this.adService.getAds())
  }

  async details(ad: Ad){
    this.selected_ad = ad
  }

  is_appliable(ad: Ad){
    let applications = ad.applicants.filter(a=>a.user === this.user!.username)
    return applications.length == 0 && ad.active && ad.remaining_number > 0
  }

  async accept(applicant: string){
    this.selected_ad!.applicants = this.selected_ad!.applicants.map(a => {
      if (a.user === applicant) {
        return {
          ...a,
          status: "prihvacen"
        };
      }
      return a;
    });
    this.selected_ad!.remaining_number = this.selected_ad!.remaining_number - 1
    if (this.selected_ad!.remaining_number == 0){
      this.selected_ad!.active = false
    }
    await firstValueFrom(this.adService.update(this.selected_ad!))

  }

  reject(applicant: string){
    this.selected_ad!.applicants = this.selected_ad!.applicants.map(a => {
      if (a.user === applicant) {
        return {
          ...a,
          status: "odbijen"
        };
      }
      return a;
    });
  }

}
