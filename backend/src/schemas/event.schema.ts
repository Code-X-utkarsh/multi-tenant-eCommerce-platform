import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EventDocument = HydratedDocument<Event>;

export enum EventType {
  PAGE_VIEW = 'page_view',
  ADD_TO_CART = 'add_to_cart',
  REMOVE_FROM_CART = 'remove_from_cart',
  CHECKOUT_STARTED = 'checkout_started',
  PURCHASE = 'purchase',
}

@Schema({
  collection: 'events',
  timestamps: false,
  versionKey: false,
})
export class Event {
  @Prop({ required: true, index: true, unique: true })
  event_id!: string;

  @Prop({ required: true, index: true })
  store_id!: string;

  @Prop({ required: true, enum: Object.values(EventType), index: true })
  event_type!: EventType;

  @Prop({ required: true, index: true })
  timestamp!: Date;

  @Prop()
  product_id?: string;

  @Prop()
  amount?: number;
}

export const EventSchema = SchemaFactory.createForClass(Event);
EventSchema.index({ store_id: 1 });
EventSchema.index({ timestamp: -1 });
EventSchema.index({ event_type: 1 });
EventSchema.index({ store_id: 1, timestamp: -1 });
EventSchema.index({ store_id: 1, event_type: 1, product_id: 1 });
EventSchema.index({ store_id: 1, timestamp: -1, event_type: 1 });

