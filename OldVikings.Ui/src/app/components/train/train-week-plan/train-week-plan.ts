import { Component, input } from '@angular/core';
import { WeeklyScheduleModel } from '../../../models/weeklySchedule.model';
import { TranslatePipe } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-train-week-plan',
  imports: [TranslatePipe, DatePipe],
  templateUrl: './train-week-plan.html',
  styleUrl: './train-week-plan.scss',
})
export class TrainWeekPlan {
  weekPlan = input.required<WeeklyScheduleModel>();
}
