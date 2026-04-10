import { TestBed } from '@angular/core/testing';

import { RatingEditService } from './rating-edit.service';

describe('RatingEditService', () => {
  let service: RatingEditService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RatingEditService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
