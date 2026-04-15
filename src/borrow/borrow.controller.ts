import { Controller, Post, Body } from '@nestjs/common';
import { BorrowService } from './borrow.service';

@Controller('borrow')
export class BorrowController {
  constructor(private borrowService: BorrowService) {}

  @Post()
  borrow(@Body() body: { memberCode: string; bookCode: string }) {
    return this.borrowService.borrowBook(
      body.memberCode,
      body.bookCode,
    );
  }
}