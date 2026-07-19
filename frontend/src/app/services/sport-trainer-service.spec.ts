import { TestBed } from '@angular/core/testing';

import { SportTrainerService } from './sport-trainer-service';

describe('SportTrainerService', () => {
  let service: SportTrainerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SportTrainerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
