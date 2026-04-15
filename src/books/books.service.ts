import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

    async findAll() {
        const books = await this.prisma.book.findMany({
            include: {
            borrows: {
                where: {
                returnedAt: null, // yang masih dipinjam
                },
            },
            },
        });

        return books.map((book) => ({
            code: book.code,
            title: book.title,
            author: book.author,
            stock: book.stock - book.borrows.length,
        }));
    }

  findOne(id: string) {
    return this.prisma.book.findUnique({
      where: { id: Number(id) },
    });
  }
}