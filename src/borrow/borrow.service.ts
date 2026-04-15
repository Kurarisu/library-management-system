import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BorrowService {
  constructor(private prisma: PrismaService) {}

  async borrowBook(memberCode: string, bookCode: string) {
    // 1. cek member
    const member = await this.prisma.member.findUnique({
      where: { code: memberCode },
      include: {
        borrows: {
          where: {
            returnedAt: null,
          },
        },
      },
    });

    if (!member) {
      throw new BadRequestException('Member not found');
    }

    // 2. cek penalty
    if (member.penaltyEnd && member.penaltyEnd > new Date()) {
      throw new BadRequestException('Member is penalized');
    }

    // 3. cek max 2 buku
    if (member.borrows.length >= 2) {
      throw new BadRequestException('Member already borrowed 2 books');
    }

    // 4. cek buku
    const book = await this.prisma.book.findUnique({
      where: { code: bookCode },
      include: {
        borrows: {
          where: {
            returnedAt: null,
          },
        },
      },
    });

    if (!book) {
      throw new BadRequestException('Book not found');
    }

    // 5. cek buku sedang dipinjam
    if (book.borrows.length > 0) {
      throw new BadRequestException('Book is currently borrowed');
    }

    // 6. create borrow
    return this.prisma.borrow.create({
      data: {
        memberId: member.id,
        bookId: book.id,
      },
    });
  }

  async returnBook(memberCode: string, bookCode: string) {
      const member = await this.prisma.member.findUnique({
          where: { code: memberCode },
      });

      if (!member) {
          throw new BadRequestException('Member not found');
      }

      const book = await this.prisma.book.findUnique({
          where: { code: bookCode },
      });

      if (!book) {
          throw new BadRequestException('Book not found');
      }

      const borrow = await this.prisma.borrow.findFirst({
          where: {
          memberId: member.id,
          bookId: book.id,
          returnedAt: null,
          },
      });

      if (!borrow) {
          throw new BadRequestException('This book is not borrowed by the member');
      }

      const now = new Date();
      const borrowedDate = new Date(borrow.borrowedAt);

      const diffTime = now.getTime() - borrowedDate.getTime();
      const diffDays = diffTime / (1000 * 60 * 60 * 24);

      // update borrow (return)
      await this.prisma.borrow.update({
          where: { id: borrow.id },
          data: {
          returnedAt: now,
          },
      });

      // penalty kalau > 7 hari
      if (diffDays > 7) {
          const penaltyUntil = new Date();
          penaltyUntil.setDate(penaltyUntil.getDate() + 3);

          await this.prisma.member.update({
          where: { id: member.id },
          data: {
              penaltyEnd: penaltyUntil,
          },
          });
      }

      return { message: 'Book returned successfully' };
  }
}