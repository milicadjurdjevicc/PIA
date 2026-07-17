import { Comment } from "./comment"
import { Like } from "./like"
import { Resource } from "./resource"
import { User } from "./user"

export class Facility {
  name = ""
  address = ""
  pib = 0 //mora da bude devetocifreni broj
  mb = "" //maticni broj
  employee1: User | null = null
  employee2: User | null = null
  city = ""
  location = ""
  working_hours = [0,24] //[from, to]
  allowed_penalties = 1
  description = ""
  approved = false
  gallery : string[] = [] //mozda stavi galeriju u resurs a onda za sve samo upitom dohvati iz svih resursa
  likes: Like[] = []
  comments: Comment[] = []
  resources: Resource[] = []

}