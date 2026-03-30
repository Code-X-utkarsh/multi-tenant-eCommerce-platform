import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AnalyticsModule } from '../analytics/analytics.module';
import { Event, EventSchema } from '../../schemas/event.schema';
import { EventsController } from './events.controller';
import { EventGeneratorService } from './event-generator.service';
import { EventService } from './event.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Event.name, schema: EventSchema }]),
    AnalyticsModule,
  ],
  controllers: [EventsController],
  providers: [EventService, EventGeneratorService],
  exports: [EventService],
})
export class EventsModule {}

