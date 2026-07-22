import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Reservation } from '../models/reservation';

@Injectable({
  providedIn: 'root',
})
export class ReservationService {

  uri = 'http://localhost:4000/reservation';

  private http = inject(HttpClient)

  getForFacilityAndCourt(facility: number, court: number | string) {
    return this.http.post<Reservation[]>(`${this.uri}/getByFacilityAndCourt`, {
      facility,
      court,
    });
  }

  reserve(reservation: Reservation) {
    return this.http.post<string>(`${this.uri}/reserve`, reservation)
  }

  getForUser(username: string) {
    return this.http.post<Reservation[]>(`${this.uri}/getForUser`, {
      username,
    });
  }

  updateReservation(reservation: Reservation) {
    return this.http.post<string>(`${this.uri}/update`, reservation)
  }

  getForEmployee(username: string) {
    return this.http.post<Reservation[]>(`${this.uri}/getForEmployee`, {
      username,
    });
  }
  
}
