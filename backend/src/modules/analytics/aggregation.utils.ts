import { EventType } from '../../schemas/event.schema';
import { GeneratedEvent } from '../events/event-generator.service';

export interface AggregationIncrement {
  store_id: string;
  date: string;
  total_events: number;
  purchases: number;
  page_views: number;
  revenue: number;
}

export function extractDate(timestamp: Date): string {
  return timestamp.toISOString().slice(0, 10);
}

export function groupEventsByStoreAndDate(events: GeneratedEvent[]): AggregationIncrement[] {
  const grouped = new Map<string, AggregationIncrement>();

  for (const event of events) {
    const date = extractDate(event.timestamp);
    const key = `${event.store_id}|${date}`;

    const current =
      grouped.get(key) ??
      {
        store_id: event.store_id,
        date,
        total_events: 0,
        purchases: 0,
        page_views: 0,
        revenue: 0,
      };

    current.total_events += 1;

    if (event.event_type === EventType.PAGE_VIEW) {
      current.page_views += 1;
    }

    if (event.event_type === EventType.PURCHASE) {
      current.purchases += 1;
      current.revenue += event.amount ?? 0;
    }

    grouped.set(key, current);
  }

  return Array.from(grouped.values());
}

