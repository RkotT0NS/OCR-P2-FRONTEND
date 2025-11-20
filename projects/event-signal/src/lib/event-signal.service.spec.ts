import { TestBed } from '@angular/core/testing';

import { EventSignalService } from './event-signal.service';

describe('EventSignalService', () => {
  let service: EventSignalService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EventSignalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
