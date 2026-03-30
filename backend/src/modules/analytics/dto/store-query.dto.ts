import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class StoreQueryDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^store_[A-Za-z0-9_-]+$/, {
    message: 'store_id must follow the format store_<id>',
  })
  store_id!: string;
}

