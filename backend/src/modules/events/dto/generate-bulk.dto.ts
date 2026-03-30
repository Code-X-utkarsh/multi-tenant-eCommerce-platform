import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class GenerateBulkDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500000)
  totalEvents!: number;

  @Type(() => Number)
  @IsInt()
  @Min(200)
  @Max(500)
  batchSize = 300;
}

