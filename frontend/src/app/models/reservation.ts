import { SportObject } from "./sportobject"
import { User } from "./user"

export class Reservation {
  user: User | null = null
  sport_object: SportObject | null = null
  date = ""
  time = ""
  duration = 0
  sport = ""
  approved = false
}