import { InjectModel } from '@nestjs/mongoose';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Model } from 'mongoose';

import { LoggerService } from '../common/logger.service';
import {
  AggregatedMetrics,
  AggregatedMetricsDocument,
} from '../../schemas/aggregated-metrics.schema';
import { Event, EventDocument, EventType } from '../../schemas/event.schema';

export interface OverviewResponse {
  revenue_today: number;
  revenue_week: number;
  revenue_month: number;
  total_events: number;
  conversion_rate: number;
  event_breakdown: {
    page_view: number;
    add_to_cart: number;
    checkout_started: number;
    purchase: number;
  };
  revenueByDay: { day: string; revenue: number }[];
}

interface OverviewCacheEntry {
  data: OverviewResponse;
  expiresAt: number;
}

@Injectable()
export class AnalyticsService {
  private readonly overviewCache = new Map<string, OverviewCacheEntry>();
  private readonly overviewCacheTtlMs = 10_000;

  constructor(
    @InjectModel(Event.name) private readonly eventModel: Model<EventDocument>,
    @InjectModel(AggregatedMetrics.name)
    private readonly aggregatedMetricsModel: Model<AggregatedMetricsDocument>,
    private readonly logger: LoggerService,
  ) {}

  async getOverview(storeId: string): Promise<OverviewResponse> {
    const cached = this.overviewCache.get(storeId);
    const nowMs = Date.now();

    if (cached && cached.expiresAt > nowMs) {
      return cached.data;
    }

    const now = new Date();
    const todayKey = this.formatDate(now);
    const weekStartKey = this.formatDate(this.addDays(now, -6));
    const monthStartKey = this.formatDate(this.addDays(now, -29));
    const monthStartDate = this.startOfDay(this.addDays(now, -29));

    try {
      const [summary] = await this.aggregatedMetricsModel
        .aggregate<{
          revenue_today: number;
          revenue_week: number;
          revenue_month: number;
          total_events: number;
          purchases: number;
          page_views: number;
        }>([
          {
            $match: {
              store_id: storeId,
              date: { $gte: monthStartKey, $lte: todayKey },
            },
          },
          {
            $group: {
              _id: null,
              revenue_today: {
                $sum: { $cond: [{ $eq: ['$date', todayKey] }, '$revenue', 0] },
              },
              revenue_week: {
                $sum: { $cond: [{ $gte: ['$date', weekStartKey] }, '$revenue', 0] },
              },
              revenue_month: { $sum: '$revenue' },
              total_events: { $sum: '$total_events' },
              purchases: { $sum: '$purchases' },
              page_views: { $sum: '$page_views' },
            },
          },
        ])
        .exec();

      const breakdownRows = await this.eventModel
        .aggregate<{ _id: EventType; count: number }>([
          {
            $match: {
              store_id: storeId,
              timestamp: { $gte: monthStartDate, $lte: now },
              event_type: {
                $in: [
                  EventType.PAGE_VIEW,
                  EventType.ADD_TO_CART,
                  EventType.CHECKOUT_STARTED,
                  EventType.PURCHASE,
                ],
              },
            },
          },
          {
            $group: {
              _id: '$event_type',
              count: { $sum: 1 },
            },
          },
        ])
        .exec();

      const eventBreakdown = {
        page_view: 0,
        add_to_cart: 0,
        checkout_started: 0,
        purchase: 0,
      };

      for (const row of breakdownRows) {
        if (row._id === EventType.PAGE_VIEW) {
          eventBreakdown.page_view = row.count;
        }

        if (row._id === EventType.ADD_TO_CART) {
          eventBreakdown.add_to_cart = row.count;
        }

        if (row._id === EventType.CHECKOUT_STARTED) {
          eventBreakdown.checkout_started = row.count;
        }

        if (row._id === EventType.PURCHASE) {
          eventBreakdown.purchase = row.count;
        }
      }

      const purchases = summary?.purchases ?? 0;
      const pageViews = summary?.page_views ?? 0;

      const weeklyMetricsRows = await this.aggregatedMetricsModel
        .find({ store_id: storeId, date: { $gte: weekStartKey, $lte: todayKey } })
        .lean().exec();

      const revenueMap = new Map<string, number>();
      weeklyMetricsRows.forEach(row => revenueMap.set(row.date, row.revenue));

      const revenueByDay = [];
      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      for (let i = 6; i >= 0; i--) {
        const d = this.addDays(now, -i);
        const dayStr = this.formatDate(d);
        revenueByDay.push({
          day: daysOfWeek[d.getUTCDay()],
          revenue: revenueMap.get(dayStr) || 0,
        });
      }

      const response: OverviewResponse = {
        revenue_today: summary?.revenue_today ?? 0,
        revenue_week: summary?.revenue_week ?? 0,
        revenue_month: summary?.revenue_month ?? 0,
        total_events: summary?.total_events ?? 0,
        conversion_rate: pageViews > 0 ? purchases / pageViews : 0,
        event_breakdown: eventBreakdown,
        revenueByDay: revenueByDay,
      };

      this.overviewCache.set(storeId, {
        data: response,
        expiresAt: nowMs + this.overviewCacheTtlMs,
      });

      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown overview query error';
      await this.logger.error('Failed to fetch overview analytics.', AnalyticsService.name, {
        store_id: storeId,
        error: message,
      });
      throw new InternalServerErrorException('Failed to fetch overview analytics.');
    }
  }

  async getTopProducts(storeId: string) {
    try {
      const items = await this.eventModel
        .aggregate<{
          product_id: string;
          revenue: number;
          purchases: number;
        }>([
          {
            $match: {
              store_id: storeId,
              event_type: EventType.PURCHASE,
              product_id: { $exists: true, $ne: null },
            },
          },
          {
            $group: {
              _id: '$product_id',
              purchases: { $sum: 1 },
              revenue: { $sum: { $ifNull: ['$amount', 0] } },
            },
          },
          { $sort: { revenue: -1, purchases: -1 } },
          { $limit: 10 },
          {
            $project: {
              _id: 0,
              product_id: '$_id',
              purchases: 1,
              revenue: 1,
            },
          },
        ])
        .exec();

      // TODO: Replace raw-event aggregation with pre-aggregated product metrics for larger scale.
      return {
        store_id: storeId,
        items,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown top products query error';
      await this.logger.error('Failed to fetch top products analytics.', AnalyticsService.name, {
        store_id: storeId,
        error: message,
      });
      throw new InternalServerErrorException('Failed to fetch top products analytics.');
    }
  }

  async getRecentActivity(storeId: string) {
    try {
      const items = await this.eventModel
        .find({ store_id: storeId })
        .select({ _id: 0, event_id: 1, event_type: 1, timestamp: 1, product_id: 1, amount: 1 })
        .sort({ timestamp: -1 })
        .limit(20)
        .lean()
        .exec();

      return {
        store_id: storeId,
        items,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown recent activity query error';
      await this.logger.error('Failed to fetch recent activity analytics.', AnalyticsService.name, {
        store_id: storeId,
        error: message,
      });
      throw new InternalServerErrorException('Failed to fetch recent activity analytics.');
    }
  }

  async getDebugMetrics() {
    try {
      const items = await this.aggregatedMetricsModel
        .find({})
        .sort({ date: -1 })
        .limit(200)
        .lean()
        .exec();

      return {
        count: items.length,
        items,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown debug metrics query error';
      await this.logger.error('Failed to fetch debug aggregated metrics.', AnalyticsService.name, {
        error: message,
      });
      throw new InternalServerErrorException('Failed to fetch debug aggregated metrics.');
    }
  }

  private formatDate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }

  private addDays(date: Date, days: number): Date {
    const copy = new Date(date);
    copy.setUTCDate(copy.getUTCDate() + days);
    return copy;
  }

  private startOfDay(date: Date): Date {
    const copy = new Date(date);
    copy.setUTCHours(0, 0, 0, 0);
    return copy;
  }
}

