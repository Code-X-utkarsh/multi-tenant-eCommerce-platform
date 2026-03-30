import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  AggregatedMetrics,
  AggregatedMetricsSchema,
} from '../../schemas/aggregated-metrics.schema';
import { Event, EventSchema } from '../../schemas/event.schema';
import { AggregationService } from './aggregation.service';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Event.name, schema: EventSchema },
      { name: AggregatedMetrics.name, schema: AggregatedMetricsSchema },
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, AggregationService],
  exports: [AnalyticsService, AggregationService],
})
export class AnalyticsModule {}

