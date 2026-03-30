import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AggregatedMetricsDocument = HydratedDocument<AggregatedMetrics>;

@Schema({
  collection: 'aggregated_metrics',
  timestamps: false,
  versionKey: false,
})
export class AggregatedMetrics {
  @Prop({ required: true, index: true })
  store_id!: string;

  @Prop({ required: true, index: true })
  date!: string;

  @Prop({ required: true, default: 0 })
  revenue!: number;

  @Prop({ required: true, default: 0 })
  total_events!: number;

  @Prop({ required: true, default: 0 })
  purchases!: number;

  @Prop({ required: true, default: 0 })
  page_views!: number;
}

export const AggregatedMetricsSchema = SchemaFactory.createForClass(AggregatedMetrics);
AggregatedMetricsSchema.index({ store_id: 1, date: 1 }, { unique: true });

