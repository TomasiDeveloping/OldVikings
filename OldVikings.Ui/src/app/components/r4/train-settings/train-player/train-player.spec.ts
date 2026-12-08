import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrainPlayer } from './train-player';

describe('TrainPlayer', () => {
  let component: TrainPlayer;
  let fixture: ComponentFixture<TrainPlayer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrainPlayer],
    }).compileComponents();

    fixture = TestBed.createComponent(TrainPlayer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
