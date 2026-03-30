import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class StartSimulationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(500)
  @Max(1000)
  eventsPerSecond?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(200)
  @Max(500)
  batchSize?: number;
}

