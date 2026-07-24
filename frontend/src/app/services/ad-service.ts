import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Ad } from '../models/ad';

@Injectable({
  providedIn: 'root',
})
export class AdService {

    uri = 'http://localhost:4000/ads';

  private http = inject(HttpClient)

  getAds(){
    return this.http.get<Ad[]>(`${this.uri}/getAll`)
  }

  insert(ad: Ad){
    return this.http.post<string>(`${this.uri}/insert`, ad)
  }
  
  update(ad: Ad){
    return this.http.post(`${this.uri}/update`, ad)
  }
}
