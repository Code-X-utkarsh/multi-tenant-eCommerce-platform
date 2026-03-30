import { InjectModel } from '@nestjs/mongoose';
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Model } from 'mongoose';

import { LoggerService } from '../common/logger.service';
import { AggregationService } from '../analytics/aggregation.service';
import { Event, EventDocument } from '../../schemas/event.schema';
import { StartSimulationDto } from './dto/start-simulation.dto';
import { EventGeneratorService, GeneratedEvent } from './event-generator.service';

export interface IngestionResult {
  requested: number;
  inserted: number;
  failed: number;
  batches: number;
}

export interface SimulationStatus {
  running: boolean;
  eventsPerSecond: number;
  batchSize: number;
  startedAt: Date | null;
}

@Injectable()
export class EventService implements OnModuleDestroy {
  private simulationTimer: NodeJS.Timeout | null = null;
  private simulationInProgress = false;
  private startedAt: Date | null = null;
  private readonly simulationConfig = {
    eventsPerSecond: 700,
    batchSize: 300,
  };

  constructor(
    @InjectModel(Event.name) private readonly eventModel: Model<EventDocument>,
    private readonly eventGenerator: EventGeneratorService,
    private readonly aggregationService: AggregationService,
    private readonly logger: LoggerService,
  ) {}

  async ingestEvents(events: GeneratedEvent[], batchSize = this.simulationConfig.batchSize): Promise<IngestionResult> {
    if (events.length === 0) {
      return { requested: 0, inserted: 0, failed: 0, batches: 0 };
    }

    let inserted = 0;
    let failed = 0;
    let batches = 0;

    for (let index = 0; index < events.length; index += batchSize) {
      const batch = events.slice(index, index + batchSize);
      batches += 1;

      try {
        const docs = await this.eventModel.insertMany(batch, { ordered: true });
        inserted += docs.length;

        const insertedEvents = docs.map((doc) => ({
          event_id: doc.event_id,
          store_id: doc.store_id,
          event_type: doc.event_type,
          timestamp: doc.timestamp,
          product_id: doc.product_id,
          amount: doc.amount,
        }));

        try {
          await this.aggregationService.aggregateEvents(insertedEvents);
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : 'Unknown aggregation error';
          await this.logger.error('Aggregation update failed after event ingestion.', EventService.name, {
            insertedEvents: insertedEvents.length,
            error: message,
          });
        }

        await this.logger.debug('Batch inserted successfully.', EventService.name, {
          batchSize: batch.length,
          insertedDocs: docs.length,
        });
      } catch (error: unknown) {
        failed += batch.length;
        const message = error instanceof Error ? error.message : 'Unknown insertMany error';
        await this.logger.error('Batch insert failed.', EventService.name, {
          batchSize: batch.length,
          error: message,
        });
      }
    }

    await this.logger.info('Ingestion completed.', EventService.name, {
      requested: events.length,
      inserted,
      failed,
      batches,
    });

    return {
      requested: events.length,
      inserted,
      failed,
      batches,
    };
  }

  async generateBulk(totalEvents: number, batchSize = this.simulationConfig.batchSize): Promise<IngestionResult> {
    let inserted = 0;
    let failed = 0;
    let batches = 0;

    for (let generated = 0; generated < totalEvents; generated += batchSize) {
      const currentBatchSize = Math.min(batchSize, totalEvents - generated);
      const events = this.eventGenerator.generateBatch(currentBatchSize);
      const result = await this.ingestEvents(events, batchSize);

      inserted += result.inserted;
      failed += result.failed;
      batches += result.batches;
    }

    await this.logger.info('Bulk generation completed.', EventService.name, {
      requested: totalEvents,
      inserted,
      failed,
      batches,
    });

    return {
      requested: totalEvents,
      inserted,
      failed,
      batches,
    };
  }

  async countEvents(): Promise<{ totalEvents: number }> {
    const totalEvents = await this.eventModel.countDocuments().exec();
    return { totalEvents };
  }

  startSimulation(dto: StartSimulationDto): { message: string; status: SimulationStatus } {
    if (this.simulationTimer) {
      return {
        message: 'Simulation already running.',
        status: this.getSimulationStatus(),
      };
    }

    this.simulationConfig.eventsPerSecond = dto.eventsPerSecond ?? this.simulationConfig.eventsPerSecond;
    this.simulationConfig.batchSize = dto.batchSize ?? this.simulationConfig.batchSize;
    this.startedAt = new Date();

    this.simulationTimer = setInterval(() => {
      void this.runSimulationTick();
    }, 1000);

    void this.logger.info('Simulation started.', EventService.name, {
      eventsPerSecond: this.simulationConfig.eventsPerSecond,
      batchSize: this.simulationConfig.batchSize,
    });

    return {
      message: 'Simulation started.',
      status: this.getSimulationStatus(),
    };
  }

  stopSimulation(): { message: string; status: SimulationStatus } {
    if (!this.simulationTimer) {
      return {
        message: 'Simulation is not running.',
        status: this.getSimulationStatus(),
      };
    }

    clearInterval(this.simulationTimer);
    this.simulationTimer = null;
    this.simulationInProgress = false;

    void this.logger.info('Simulation stopped.', EventService.name, {
      startedAt: this.startedAt?.toISOString() ?? null,
      stoppedAt: new Date().toISOString(),
    });

    return {
      message: 'Simulation stopped.',
      status: this.getSimulationStatus(),
    };
  }

  getSimulationStatus(): SimulationStatus {
    return {
      running: this.simulationTimer !== null,
      eventsPerSecond: this.simulationConfig.eventsPerSecond,
      batchSize: this.simulationConfig.batchSize,
      startedAt: this.startedAt,
    };
  }

  onModuleDestroy(): void {
    if (this.simulationTimer) {
      clearInterval(this.simulationTimer);
      this.simulationTimer = null;
    }

    void this.logger.debug('EventService module destroy hook executed.', EventService.name);
  }

  private async runSimulationTick(): Promise<void> {
    if (this.simulationInProgress) {
      await this.logger.debug('Skipping simulation tick because previous batch is still running.', EventService.name);
      return;
    }

    this.simulationInProgress = true;

    try {
      const events = this.eventGenerator.generateBatch(this.simulationConfig.eventsPerSecond);
      const result = await this.ingestEvents(events, this.simulationConfig.batchSize);

      await this.logger.info('Simulation tick completed.', EventService.name, {
        requested: result.requested,
        inserted: result.inserted,
        failed: result.failed,
        batches: result.batches,
      });
    } finally {
      this.simulationInProgress = false;
    }
  }
}


