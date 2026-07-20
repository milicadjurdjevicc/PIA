import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeaderComponent } from './header-component';

class RouterStub {
  url = '/forgot-password';
  navigate = jasmine.createSpy('navigate');
}

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not redirect on public routes when no user is logged in', () => {
    localStorage.removeItem('user');
    component.router = new RouterStub() as any;

    component.ngOnInit();

    expect(component.router.navigate).not.toHaveBeenCalled();
  });
});
