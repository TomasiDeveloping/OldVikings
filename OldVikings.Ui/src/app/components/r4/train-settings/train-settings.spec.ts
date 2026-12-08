import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrainSettings } from './train-settings';

describe('TrainSettings', () => {
  let component: TrainSettings;
  let fixture: ComponentFixture<TrainSettings>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrainSettings],
    }).compileComponents();

    fixture = TestBed.createComponent(TrainSettings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
