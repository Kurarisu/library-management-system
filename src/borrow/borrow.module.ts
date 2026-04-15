import { Module } from '@nestjs/common';
import { BorrowController } from './borrow.controller';
import { ReturnController } from './return.controller';
import { BorrowService } from './borrow.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [BorrowController, ReturnController],
  providers: [BorrowService, PrismaService],
})
export class BorrowModule {}