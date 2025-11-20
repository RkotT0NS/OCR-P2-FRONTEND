import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventSignalComponent } from './event-signal.component';

describe('EventSignalComponent', () => {
  let component: EventSignalComponent;
  let fixture: ComponentFixture<EventSignalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventSignalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EventSignalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
