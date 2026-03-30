import { Injectable } from '@nestjs/common';
import { faker } from '@faker-js/faker';

import { EventType } from '../../schemas/event.schema';

export interface GeneratedEvent {
  event_id: string;
  store_id: string;
  event_type: EventType;
  timestamp: Date;
  product_id?: string;
  amount?: number;
}

@Injectable()
export class EventGeneratorService {
  private readonly stores = Array.from({ length: 10 }, (_, index) => `store_${index + 1}`);
  private readonly products = Array.from({ length: 50 }, (_, index) => `prod_${index + 1}`);

  generateBatch(count: number): GeneratedEvent[] {
    return Array.from({ length: count }, () => this.generateEvent());
  }

  generateEvent(): GeneratedEvent {
    const eventType = this.getWeightedEventType();
    const event: GeneratedEvent = {
      event_id: faker.string.uuid(),
      store_id: faker.helpers.arrayElement(this.stores),
      event_type: eventType,
      timestamp: new Date(),
    };

    if (eventType !== EventType.PAGE_VIEW || faker.number.int({ min: 1, max: 100 }) <= 70) {
      event.product_id = faker.helpers.arrayElement(this.products);
    }

    if (eventType === EventType.PURCHASE) {
      event.amount = faker.number.float({ min: 10, max: 500, fractionDigits: 2 });
    }

    return event;
  }

  private getWeightedEventType(): EventType {
    const roll = faker.number.int({ min: 1, max: 100 });

    if (roll <= 50) {
      return EventType.PAGE_VIEW;
    }

    if (roll <= 70) {
      return EventType.ADD_TO_CART;
    }

    if (roll <= 80) {
      return EventType.CHECKOUT_STARTED;
    }

    if (roll <= 90) {
      return EventType.PURCHASE;
    }

    return EventType.REMOVE_FROM_CART;
  }
}


