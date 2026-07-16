import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminObjectComponent } from './admin-object-component';

describe('AdminObjectComponent', () => {
  let component: AdminObjectComponent;
  let fixture: ComponentFixture<AdminObjectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminObjectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminObjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
