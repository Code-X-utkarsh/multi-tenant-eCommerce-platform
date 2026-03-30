import { Body, Controller, Get, Post } from '@nestjs/common';

import { GenerateBulkDto } from './dto/generate-bulk.dto';
import { StartSimulationDto } from './dto/start-simulation.dto';
import { EventService } from './event.service';

@Controller('events')
export class EventsController {
  constructor(private readonly eventService: EventService) {}

  @Post('start-simulation')
  startSimulation(@Body() dto: StartSimulationDto) {
    return this.eventService.startSimulation(dto);
  }

  @Post('stop-simulation')
  stopSimulation() {
    return this.eventService.stopSimulation();
  }

  @Post('generate-bulk')
  generateBulk(@Body() dto: GenerateBulkDto) {
    return this.eventService.generateBulk(dto.totalEvents, dto.batchSize);
  }

  @Get('count')
  countEvents() {
    return this.eventService.countEvents();
  }

  @Get('simulation-status')
  getSimulationStatus() {
    return this.eventService.getSimulationStatus();
  }
}

