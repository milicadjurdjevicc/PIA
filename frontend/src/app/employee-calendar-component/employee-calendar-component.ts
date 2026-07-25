import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventInput } from '@fullcalendar/core';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import { firstValueFrom } from 'rxjs';
import { Facility } from '../models/facility';
import { Reservation } from '../models/reservation';
import { Resource } from '../models/resource';
import { User } from '../models/user';
import { FacilityService } from '../services/facility-service';
import { ReservationService } from '../services/reservation-service';

@Component({
  selector: 'app-employee-calendar-component',
  imports: [FormsModule, FullCalendarModule],
  templateUrl: './employee-calendar-component.html',
  styleUrl: './employee-calendar-component.css',
})
export class EmployeeCalendarComponent implements OnInit {

  router = inject(Router)
  facilityService = inject(FacilityService)
  reservationService = inject(ReservationService)

  user: User | null = null
  facilities: Facility[] = []
  resources: Resource[] = []
  selectedFacilityIndex = 0
  selectedResourceIndex = 0
  reservations: Reservation[] = []

  calendarOptions: CalendarOptions = {
    initialView: 'timeGridWeek',
    plugins: [timeGridPlugin, interactionPlugin],
    locale: 'sr',
    firstDay: 1,
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: ''
    },
    slotMinTime: '08:00:00',
    slotMaxTime: '23:00:00',
    slotDuration: '01:00:00',
    allDaySlot: false,
    height: 'auto',
    editable: false,
    eventStartEditable: false,
    eventDurationEditable: false,
    eventOverlap: false,
    events: [],
    eventAllow: (dropInfo, draggedEvent) => {
      const reservation = this.getReservationById(draggedEvent?.id ?? null)
      return !!reservation && this.canMoveReservation(reservation, dropInfo.start)
    },
    eventDrop: (info) => {
      void this.onEventDrop(info)
    }
  }

  async ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('user') || 'null')
    if (!this.user || this.user.type !== 'employee') {
      this.router.navigate(['/'])
      return
    }

    this.facilities = await firstValueFrom(
      this.facilityService.getForEmployee(this.user.username)
    )
    this.selectedFacilityIndex = 0
    this.resources = this.selectedFacility?.resources ?? []
    this.selectedResourceIndex = 0
    await this.loadReservations()
  }

  async previousFacility() {
    if (!this.facilities.length) return
    this.selectedFacilityIndex =
      (this.selectedFacilityIndex - 1 + this.facilities.length) % this.facilities.length
    await this.onFacilityChange()
  }

  async nextFacility() {
    if (!this.facilities.length) return
    this.selectedFacilityIndex =
      (this.selectedFacilityIndex + 1) % this.facilities.length
    await this.onFacilityChange()
  }

  async onFacilityChange() {
    this.resources = this.selectedFacility?.resources ?? []
    this.selectedResourceIndex = 0
    await this.loadReservations()
  }

  async previousResource() {
    if (!this.resources.length) return
    this.selectedResourceIndex =
      (this.selectedResourceIndex - 1 + this.resources.length) % this.resources.length
    await this.loadReservations()
  }

  async nextResource() {
    if (!this.resources.length) return
    this.selectedResourceIndex =
      (this.selectedResourceIndex + 1) % this.resources.length
    await this.loadReservations()
  }

  async onResourceChange() {
    await this.loadReservations()
  }

  get selectedFacility() {
    return this.facilities[this.selectedFacilityIndex] ?? null
  }

  get selectedResource() {
    return this.resources[this.selectedResourceIndex] ?? null
  }

  get selectedFacilityPosition() {
    return this.facilities.length
      ? `${this.selectedFacilityIndex + 1} / ${this.facilities.length}`
      : ''
  }

  get selectedResourcePosition() {
    return this.resources.length
      ? `${this.selectedResourceIndex + 1} / ${this.resources.length}`
      : ''
  }

  get canDragAndDropReservations() {
    return this.selectedResource?.open === false
  }

  async loadReservations() {
    if (!this.selectedFacility || !this.selectedResource) {
      this.reservations = []
      this.updateCalendar([])
      return
    }

    this.reservations = await firstValueFrom(
      this.reservationService.getForFacilityAndCourt(
        this.selectedFacility.pib,
        this.selectedResource.name
      )
    ) ?? []

    const events: EventInput[] = this.reservations.map((reservation) => {
      const start = new Date(reservation.date)
      const duration = Math.max(1, Number(reservation.duration) || 1)
      const end = new Date(start.getTime() + duration * 60 * 60 * 1000)
      const isTraining = reservation.type === 'training'

      return {
        id: reservation._id,
        title: isTraining ? 'Trening' : 'Rezervacija',
        start,
        end,
        classNames: [isTraining ? 'employee-event--training' : 'employee-event--reservation'],
        editable: this.canDragAndDropReservations,
        startEditable: this.canDragAndDropReservations,
        durationEditable: false
      }
    })

    this.updateCalendar(events)
  }

  private updateCalendar(events: EventInput[]) {
    const startHour = this.selectedFacility?.working_hours?.[0] ?? 8
    const endHour = this.selectedFacility?.working_hours?.[1] ?? 22

    this.calendarOptions = {
      ...this.calendarOptions,
      slotMinTime: `${this.padHour(startHour)}:00:00`,
      slotMaxTime: `${this.padHour(endHour)}:00:00`,
      editable: this.canDragAndDropReservations,
      eventStartEditable: this.canDragAndDropReservations,
      events
    }
  }

  private getReservationById(reservationId: string | null) {
    if (!reservationId) return null
    return this.reservations.find(
      (reservation) => reservation._id === reservationId
    ) ?? null
  }

  private canMoveReservation(reservation: Reservation, targetDate: Date) {
    if (!this.canDragAndDropReservations) return false
    if (targetDate.getTime() < Date.now()) return false

    const duration = Math.max(1, Number(reservation.duration) || 1)
    const targetEnd = new Date(targetDate.getTime() + duration * 60 * 60 * 1000)

    return !this.reservations.some((other) => {
      if (other._id === reservation._id) return false

      const otherStart = new Date(other.date)
      const otherDuration = Math.max(1, Number(other.duration) || 1)
      const otherEnd = new Date(
        otherStart.getTime() + otherDuration * 60 * 60 * 1000
      )

      return targetDate < otherEnd && targetEnd > otherStart
    })
  }

  private async onEventDrop(info: any) {
    const reservation = this.getReservationById(info.event.id)
    const targetDate = info.event.start ? new Date(info.event.start) : null

    if (!reservation || !targetDate || !this.canMoveReservation(reservation, targetDate)) {
      info.revert()
      return
    }

    try {
      const response = await firstValueFrom(
        this.reservationService.updateReservation({
          ...reservation,
          date: targetDate
        })
      )

      if (response !== 'OK') {
        info.revert()
        return
      }

      await this.loadReservations()
    } catch (error) {
      console.error(error)
      info.revert()
    }
  }

  private padHour(hour: number) {
    return Math.max(0, Math.min(24, Math.floor(hour)))
      .toString()
      .padStart(2, '0')
  }
}
