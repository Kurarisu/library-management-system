import { ApiProperty } from '@nestjs/swagger';

export class BorrowDto {
  @ApiProperty()
  memberCode: string;

  @ApiProperty()
  bookCode: string;
}