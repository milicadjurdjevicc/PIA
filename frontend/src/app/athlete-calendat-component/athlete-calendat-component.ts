import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Facility } from '../models/facility';
import { Reservation } from '../models/reservation';
import { ReservationService } from '../services/reservation-service';
import { SportTrainerService } from '../services/sport-trainer-service';
import { Resource } from '../models/resource';
import { Trainer } from '../models/trainer';
import { FacilityService } from '../services/facility-service';

import { FullCalendarModule, FullCalendarComponent } from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

@Component({
  selector: 'app-athlete-calendat-component',
  imports: [FormsModule, FullCalendarModule],
  templateUrl: './athlete-calendat-component.html',
  styleUrl: './athlete-calendat-component.css',
})
export class AthleteCalendatComponent implements OnInit {

  @ViewChild('calendar') calendarComponent!: FullCalendarComponent;

  router = inject(Router)
  reservationService = inject(ReservationService)
  stService = inject(SportTrainerService)
  facilittyService = inject(FacilityService)

  object: Facility | null = null
  selected_resource = new Resource()
  resources: Facility['resources'] = []
  selected_resource_index = 0
  reservations: Reservation[] = []
  reservation_duration = 1
  reservation_sport = ''
  reservation_type = 'reservation'
  form_msg = ''
  submitting = false
  sports: string[] = []
  trainer: Trainer | null = null

  selected_date = new Date()

  calendarOptions: CalendarOptions = {
    initialView: 'timeGridWeek',

    plugins: [
      timeGridPlugin,
      interactionPlugin
    ],

    locale: 'sr',
    firstDay: 1,

    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: ''
    },

    slotMinTime: '00:00:00',
    slotMaxTime: '24:00:00',
    slotDuration: '01:00:00',

    allDaySlot: false,
    height: 'auto',
    selectable: true,

    selectAllow: (selectInfo) => {
      let now = new Date()
      if (selectInfo.start < now) {
        return false
      }
      return !this.reservations.some(r => {
        const start = new Date(r.date);

        const end = new Date(
          start.getTime() +
          Number(r.duration) * 60 * 60 * 1000
        );

        return (
          selectInfo.start < end &&
          selectInfo.end > start
        );
      });
    },

    select: (info) => {
      this.selectSlot(info);
    },

    events: []
  };

  async ngOnInit() {
    this.trainer = JSON.parse(localStorage.getItem('trainer') || 'null');

    if (this.trainer) {
      this.object = await firstValueFrom(
        this.facilittyService.find(this.trainer.facility_pib)
      );

      this.selected_resource =
        this.object.resources.find(
          r => r.name === this.trainer!.court!.name
        ) ?? new Resource();
    } else {
      this.object = JSON.parse(
        localStorage.getItem('object') || 'null'
      );

      if (!this.object) {
        this.router.navigate(['']);
        return;
      }

      this.resources = this.object.resources ?? [];

      const filters = JSON.parse(
        localStorage.getItem('filters') || '{}'
      );

      if (filters.sport) {
        this.resources = this.resources.filter(
          r => r.sports.includes(filters.sport)
        );
      }

      if (filters.type === 'open') {
        this.resources = this.resources.filter(r => r.open === true);
      } else if (filters.type === 'closed') {
        this.resources = this.resources.filter(r => r.open === false);
      }

      if (filters.free) {
        this.resources = await this.filterResourcesWithFreeSlotsToday(
          this.resources
        );
      }

      this.selected_resource = this.resources[0] ?? new Resource();

      const sports = await firstValueFrom(
        this.stService.getSports()
      );

      this.sports = sports.map(s => s.name);
    }

    this.calendarOptions = {
      ...this.calendarOptions,

      slotMinTime:
        `${this.object.working_hours[0]
          .toString()
          .padStart(2, '0')}:00:00`,

      slotMaxTime:
        `${(this.object.working_hours[1])
          .toString()
          .padStart(2, '0')}:00:00`
    };

    await this.loadReservations();
  }

  async loadReservations() {
    if (!this.object || !this.resources.length && !this.trainer) {
      console.log("ovaj je uslov")
      this.reservations = [];
      this.calendarOptions = {
        ...this.calendarOptions,
        events: []
      };
      return;
    }

    console.log(this.selected_resource.facility,
      this.selected_resource.name)

    this.reservations = await firstValueFrom(this.reservationService.getForFacilityAndCourt(
        this.object!.pib,
        this.selected_resource.name
    )
    );

    console.log(this.reservations)

    const events = this.reservations.map(r => {
      const start = new Date(r.date);

      return {
        //ovde se menja sta ce da se prikazuje
        id: r._id,
        title: r.sport,
        start,
        end: new Date(
          start.getTime() +
          Number(r.duration) * 60 * 60 * 1000
        ),
        editable: false
      };
    });

    this.calendarOptions = {
      ...this.calendarOptions,
      events: events
    };
  }

  private async filterResourcesWithFreeSlotsToday(
    resources: Facility['resources']
  ) {
    if (!this.object) {
      return [];
    }

    const todayKey = this.formatDateKey(new Date());

    const filtered = await Promise.all(
      resources.map(async (resource) => {
        const reservations = await firstValueFrom(
          this.reservationService.getForFacilityAndCourt(
            this.object!.pib,
            resource.name
          )
        ).catch(() => []) as Reservation[];

        return this.resourceHasFreeSlotToday(
          reservations,
          this.object!,
          todayKey
        )
          ? resource
          : null;
      })
    );

    return filtered.filter(
      (resource): resource is Resource => resource !== null
    );
  }

  private resourceHasFreeSlotToday(
    reservations: Reservation[],
    facility: Facility,
    todayKey: string
  ) {
    const workingStart = facility.working_hours[0];
    const workingEnd = facility.working_hours[1];

    for (let hour = workingStart; hour < workingEnd; hour++) {
      const slotTaken = reservations.some(
        reservation => this.slotOccupiesHour(
          reservation,
          todayKey,
          hour
        )
      );

      if (!slotTaken) {
        return true;
      }
    }

    return false;
  }

  private slotOccupiesHour(
    reservation: Reservation,
    todayKey: string,
    hour: number
  ) {
    const start = new Date(reservation.date);
    if (this.formatDateKey(start) !== todayKey) {
      return false;
    }

    const duration = Math.max(1, Number(reservation.duration) || 1);
    const reservationStartHour = start.getHours();
    const reservationEndHour = reservationStartHour + duration;

    return hour >= reservationStartHour && hour < reservationEndHour;
  }

  private formatDateKey(date: Date) {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  async previousResource() {

    console.log("previousResource called");

    if (!this.resources.length) {
      console.log("No resources available.");
      return;
    }

    this.selected_resource_index = (this.selected_resource_index - 1 + this.resources.length) % this.resources.length;
    console.log("Selected resource index:", this.selected_resource_index);

    this.selected_resource =
      this.resources[this.selected_resource_index];

    await this.loadReservations();
  }

  async nextResource() {

    if (!this.resources.length) {
      return;
    }

    this.selected_resource_index =
      (this.selected_resource_index + 1)
      % this.resources.length;

    this.selected_resource =
      this.resources[this.selected_resource_index];

    await this.loadReservations();
  }

  get selectedReservationDateLabel() {
    return this.selected_date
      ? this.formatDetailedDate(this.selected_date)
      : '';
  }

  get selectedReservationTimeLabel() {
    return this.selected_date
      ? this.selected_date.toLocaleTimeString('sr-RS', {
        hour: '2-digit',
        minute: '2-digit'
      })
      : '';
  }

  get maxSelectableDuration() {
    if (!this.selected_date) {
      return 1;
    }

    const endHour = this.object?.working_hours?.[1] ?? 22;
    const selectedHour = this.selected_date.getHours();

    return Math.max(1, endHour - selectedHour);
  }

  async submitReservation() {
    if (!this.object || !this.selected_date || !this.selected_resource) {
      this.form_msg = 'Izaberite slobodan termin i resurs.'
      return
    }

    const user = JSON.parse(localStorage.getItem('user') || 'null')
    if (!user) {
      this.form_msg = 'Morate biti prijavljeni da biste rezervisali termin.'
      return
    }

    let sport = this.reservation_sport.trim()
    if (this.trainer) {
      sport = this.trainer.specialization
    }
    if (!sport) {
      this.form_msg = 'Unesite sport za rezervaciju.'
      return
    }

    this.reservation_duration = Math.min(Math.max(1, Math.floor(this.reservation_duration || 1)), this.maxSelectableDuration)

    const date = this.selected_date;

    if (!date) {
      this.form_msg = 'Izaberite termin na kalendaru.';
      return;
    }

    date.setMinutes(0, 0, 0);

    this.submitting = true
    this.form_msg = ''

    try {
      let new_reservation: Reservation = {
        user: user.username,
        facility: this.object,
        date,
        duration: this.reservation_duration,
        sport,
        status: 'cekanje',
        court: this.selected_resource.name,
        type: this.reservation_type,
        trainer: null,
      }

      if (this.trainer) {
        new_reservation.trainer = this.trainer
        new_reservation.type = 'training'
        new_reservation.status = ""
      }

      const response = await firstValueFrom(this.reservationService.reserve(new_reservation))

      if (response === 'OK') {
        this.reservation_sport = ''
        this.reservation_duration = 1
        this.reservation_type = 'reservation'
        await this.loadReservations()
        this.form_msg = response
        return
      }

      this.form_msg = response
    } catch (error) {
      console.error(error)
      this.form_msg = 'Greška prilikom rezervacije.'
    } finally {
      this.submitting = false
    }
  }

  selectSlot(info: any) {

    this.selected_date = new Date(info.start);

    this.reservation_duration =
      (info.end.getTime() - info.start.getTime())
      / (1000 * 60 * 60);

    this.form_msg = '';
  }

  private addDays(date: Date, days: number) {
    const nextDate = new Date(date)
    nextDate.setDate(nextDate.getDate() + days)
    return nextDate
  }

  private formatDateRange(date: Date) {
    const day = date.getDate()
    const month = this.monthNamesLong[date.getMonth()]
    return `${day}. ${month} ${date.getFullYear()}`
  }

  private formatDetailedDate(date: Date) {
    const weekday = ['Nedelja', 'Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota'][date.getDay()]
    const day = date.getDate().toString().padStart(2, '0')
    const month = this.monthNamesLong[date.getMonth()]
    return `${weekday}, ${day}. ${month} ${date.getFullYear()}`
  }

  private readonly monthNamesShort = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec']

  private readonly monthNamesLong = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar']
}
