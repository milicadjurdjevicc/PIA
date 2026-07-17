import { Facility } from "./facility"
import { Trainer } from "./trainer"
import { User } from "./user"

export class Reservation {
  user: User | null = null
  facility: Facility | null = null
  date = new Date()
  duration = 0 //u satima
  sport = ""
  status = "" //pending, cancelled, approved, denied
  court = 0 //id
  type = "" //reservation/ training
  trainer: Trainer | null = null
}