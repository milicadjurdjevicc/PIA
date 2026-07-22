import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AthleteCalendatComponent } from './athlete-calendat-component';

describe('AthleteCalendatComponent', () => {
  let component: AthleteCalendatComponent;
  let fixture: ComponentFixture<AthleteCalendatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AthleteCalendatComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AthleteCalendatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
