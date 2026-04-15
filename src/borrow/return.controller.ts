import { Controller, Post, Body } from '@nestjs/common';
import { BorrowService } from './borrow.service';

@Controller('return')
export class ReturnController {
  constructor(private borrowService: BorrowService) {}

  @Post()
  returnBook(@Body() body: { memberCode: string; bookCode: string }) {
    return this.borrowService.returnBook(
      body.memberCode,
      body.bookCode,
    );
  }
}