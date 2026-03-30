import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { LoggerService } from '../common/logger.service';
import {
  AggregatedMetrics,
  AggregatedMetricsDocument,
} from '../../schemas/aggregated-metrics.schema';
import { GeneratedEvent } from '../events/event-generator.service';
import {
  AggregationIncrement,
  groupEventsByStoreAndDate,
} from './aggregation.utils';

@Injectable()
export class AggregationService {
  constructor(
    @InjectModel(AggregatedMetrics.name)
    private readonly aggregatedMetricsModel: Model<AggregatedMetricsDocument>,
    private readonly logger: LoggerService,
  ) {}

  async aggregateEvents(events: GeneratedEvent[]): Promise<void> {
    if (events.length === 0) {
      return;
    }

    const groupedIncrements = groupEventsByStoreAndDate(events);
    await this.logger.debug('Computed grouped increments for aggregation.', AggregationService.name, {
      sourceEvents: events.length,
      groupedBuckets: groupedIncrements.length,
    });
    await this.applyIncrements(groupedIncrements);
  }

  private async applyIncrements(increments: AggregationIncrement[]): Promise<void> {
    if (increments.length === 0) {
      return;
    }

    const operations = increments.map((increment) => ({
      updateOne: {
        filter: {
          store_id: increment.store_id,
          date: increment.date,
        },
        update: {
          $setOnInsert: {
            store_id: increment.store_id,
            date: increment.date,
          },
          $inc: {
            total_events: increment.total_events,
            page_views: increment.page_views,
            purchases: increment.purchases,
            revenue: increment.revenue,
          },
        },
        upsert: true,
      },
    }));

    try {
      const result = await this.aggregatedMetricsModel.bulkWrite(operations, { ordered: false });
      await this.logger.info('Aggregated metrics updated.', AggregationService.name, {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
        upsertedCount: result.upsertedCount,
        buckets: increments.length,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown bulkWrite error';
      await this.logger.error('Failed to update aggregated metrics.', AggregationService.name, {
        error: message,
        buckets: increments.length,
      });
      throw error;
    }
  }
}

