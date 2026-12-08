import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrainConductor } from './train-conductor';

describe('TrainConductor', () => {
  let component: TrainConductor;
  let fixture: ComponentFixture<TrainConductor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrainConductor],
    }).compileComponents();

    fixture = TestBed.createComponent(TrainConductor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
