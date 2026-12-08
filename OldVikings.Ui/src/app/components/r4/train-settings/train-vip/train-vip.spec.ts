import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrainVip } from './train-vip';

describe('TrainVip', () => {
  let component: TrainVip;
  let fixture: ComponentFixture<TrainVip>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrainVip],
    }).compileComponents();

    fixture = TestBed.createComponent(TrainVip);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
