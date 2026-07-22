import { Facility } from "./facility"

export class Resource{
    open = true
    type = "" //court, hall, arena
    description =""
    capacity =0
    name = ""
    id = 0
    facility = 0
    sports: string[] = []
    gallery: string[] = []
}