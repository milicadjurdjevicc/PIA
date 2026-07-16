import { SportObject } from "./sportobject"

export class User{
  name = ""
  lastname = ""
  username = ""
  password = ""
  email = ""
  type = ""
  phone= ""
  image = ""
  sport_object: SportObject | null = null
  favorite_sports: string[] = []
}