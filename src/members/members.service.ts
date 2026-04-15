import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MembersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const members = await this.prisma.member.findMany({
      include: {
        borrows: {
          where: {
            returnedAt: null, // hanya yang belum dikembalikan
          },
        },
      },
    });

    return members.map((member) => ({
      code: member.code,
      name: member.name,
      borrowedBooks: member.borrows.length,
    }));
  }

  async findOne(id: string) {
    const member = await this.prisma.member.findUnique({
      where: { id: Number(id) },
      include: {
        borrows: {
          where: {
            returnedAt: null,
          },
        },
      },
    });

    if (!member) return null;

    return {
      code: member.code,
      name: member.name,
      borrowedBooks: member.borrows.length,
    };
  }
}