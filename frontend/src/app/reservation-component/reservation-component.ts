import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Reservation } from '../models/reservation';
import { ReservationService } from '../services/reservation-service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs/internal/firstValueFrom';

@Component({
  selector: 'app-reservation-component',
  imports: [],
  templateUrl: './reservation-component.html',
  styleUrl: './reservation-component.css',
})
export class ReservationComponent implements OnInit {

  user: User | null= null;
  reservations : Reservation[] = []

  reservationService = inject(ReservationService)
  router = inject(Router)

  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user || this.user.type !== "employee"){
      this.router.navigate(['/']);
      return 
    }
    this.reservations = await firstValueFrom(this.reservationService.getForEmployee(this.user.username))
    this.reservations = this.reservations.filter(r => r.type == "reservation")
  }

  async confirm_reservation(reservation: Reservation){
    reservation.status = "potvrdjena"
    await firstValueFrom(this.reservationService.updateReservation(reservation))
  }

  async deny_reservation(reservation: Reservation){
    reservation.status = "odbijena"
    await firstValueFrom(this.reservationService.updateReservation(reservation))
  }

  is_cancelable(reservation: Reservation){
    let now = new Date();
    let reservationDate = new Date(reservation.date);
    let diffInMs = reservationDate.getTime() - now.getTime();
    let diffInMins = diffInMs / (1000 * 60);
    console.log(now, reservationDate)
    console.log(diffInMins, reservation.status)
    return diffInMins >= -10 && reservation.status === "cekanje";
  }

  format_start_to_end(reservation: Reservation): string {
    const start = new Date(reservation.date);

    const end = new Date(start);
    end.setHours(end.getHours() + reservation.duration);

    const formatDateTime = (date: Date): string => {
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

}
