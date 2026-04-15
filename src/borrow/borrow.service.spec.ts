import { Test, TestingModule } from '@nestjs/testing';
import { BorrowService } from './borrow.service';
import { PrismaService } from '../prisma/prisma.service';
import { BadRequestException } from '@nestjs/common';

describe('BorrowService', () => {
  let service: BorrowService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowService,
        {
          provide: PrismaService,
          useValue: {
            member: {
              findUnique: jest.fn(),
              update: jest.fn(),
            },
            book: {
              findUnique: jest.fn(),
            },
            borrow: {
              create: jest.fn(),
              findFirst: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<BorrowService>(BorrowService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('borrowBook', () => {
    it('should successfully borrow a book', async () => {
      const mockMember = {
        id: 1,
        code: 'M001',
        name: 'Angga',
        penaltyEnd: null,
        borrows: [],
      };

      const mockBook = {
        id: 1,
        code: 'JK-45',
        title: 'Harry Potter',
        author: 'J.K Rowling',
        stock: 1,
        borrows: [],
      };

      const mockBorrow = {
        id: 1,
        memberId: 1,
        bookId: 1,
        borrowedAt: new Date(),
        returnedAt: null,
      };

      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(mockMember);
      (prismaService.book.findUnique as jest.Mock).mockResolvedValue(mockBook);
      (prismaService.borrow.create as jest.Mock).mockResolvedValue(mockBorrow);

      const result = await service.borrowBook('M001', 'JK-45');

      expect(result).toEqual(mockBorrow);
    });

    it('should throw error if member not found', async () => {
      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.borrowBook('M001', 'JK-45')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw error if member has active penalty', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);

      const mockMember = {
        id: 1,
        code: 'M001',
        name: 'Angga',
        penaltyEnd: futureDate,
        borrows: [],
      };

      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(mockMember);

      await expect(service.borrowBook('M001', 'JK-45')).rejects.toThrow(
        'Member is penalized',
      );
    });

    it('should throw error if member already borrowed 2 books', async () => {
      const mockMember = {
        id: 1,
        code: 'M001',
        name: 'Angga',
        penaltyEnd: null,
        borrows: [
          { id: 1, bookId: 1 },
          { id: 2, bookId: 2 },
        ],
      };

      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(mockMember);

      await expect(service.borrowBook('M001', 'JK-45')).rejects.toThrow(
        'Member already borrowed 2 books',
      );
    });

    it('should throw error if book not found', async () => {
      const mockMember = {
        id: 1,
        code: 'M001',
        name: 'Angga',
        penaltyEnd: null,
        borrows: [],
      };

      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(mockMember);
      (prismaService.book.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.borrowBook('M001', 'JK-45')).rejects.toThrow(
        'Book not found',
      );
    });

    it('should throw error if book is already borrowed', async () => {
      const mockMember = {
        id: 1,
        code: 'M001',
        name: 'Angga',
        penaltyEnd: null,
        borrows: [],
      };

      const mockBook = {
        id: 1,
        code: 'JK-45',
        title: 'Harry Potter',
        author: 'J.K Rowling',
        stock: 1,
        borrows: [{ id: 1, memberId: 2 }],
      };

      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(mockMember);
      (prismaService.book.findUnique as jest.Mock).mockResolvedValue(mockBook);

      await expect(service.borrowBook('M001', 'JK-45')).rejects.toThrow(
        'Book is currently borrowed',
      );
    });
  });

  describe('returnBook', () => {
    it('should successfully return a book without penalty', async () => {
      const mockMember = {
        id: 1,
        code: 'M001',
        name: 'Angga',
      };

      const mockBook = {
        id: 1,
        code: 'JK-45',
      };

      const borrowedDate = new Date();
      borrowedDate.setDate(borrowedDate.getDate() - 5);

      const mockBorrow = {
        id: 1,
        memberId: 1,
        bookId: 1,
        borrowedAt: borrowedDate,
        returnedAt: null,
      };

      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(mockMember);
      (prismaService.book.findUnique as jest.Mock).mockResolvedValue(mockBook);
      (prismaService.borrow.findFirst as jest.Mock).mockResolvedValue(mockBorrow);
      (prismaService.borrow.update as jest.Mock).mockResolvedValue({
        ...mockBorrow,
        returnedAt: new Date(),
      });

      const result = await service.returnBook('M001', 'JK-45');

      expect(result).toEqual({ message: 'Book returned successfully' });
      expect(prismaService.member.update).not.toHaveBeenCalled();
    });

    it('should return book with penalty if late (> 7 days)', async () => {
      const mockMember = {
        id: 1,
        code: 'M001',
        name: 'Angga',
      };

      const mockBook = {
        id: 1,
        code: 'JK-45',
      };

      const borrowedDate = new Date();
      borrowedDate.setDate(borrowedDate.getDate() - 10);

      const mockBorrow = {
        id: 1,
        memberId: 1,
        bookId: 1,
        borrowedAt: borrowedDate,
        returnedAt: null,
      };

      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(mockMember);
      (prismaService.book.findUnique as jest.Mock).mockResolvedValue(mockBook);
      (prismaService.borrow.findFirst as jest.Mock).mockResolvedValue(mockBorrow);
      (prismaService.borrow.update as jest.Mock).mockResolvedValue({
        ...mockBorrow,
        returnedAt: new Date(),
      });
      (prismaService.member.update as jest.Mock).mockResolvedValue(mockMember);

      const result = await service.returnBook('M001', 'JK-45');

      expect(result).toEqual({ message: 'Book returned successfully' });
      expect(prismaService.member.update).toHaveBeenCalled();
    });

    it('should throw error if member not found', async () => {
      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.returnBook('M001', 'JK-45')).rejects.toThrow(
        'Member not found',
      );
    });

    it('should throw error if book not found', async () => {
      const mockMember = {
        id: 1,
        code: 'M001',
        name: 'Angga',
      };

      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(mockMember);
      (prismaService.book.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.returnBook('M001', 'JK-45')).rejects.toThrow(
        'Book not found',
      );
    });

    it('should throw error if book was not borrowed by member', async () => {
      const mockMember = {
        id: 1,
        code: 'M001',
        name: 'Angga',
      };

      const mockBook = {
        id: 1,
        code: 'JK-45',
      };

      (prismaService.member.findUnique as jest.Mock).mockResolvedValue(mockMember);
      (prismaService.book.findUnique as jest.Mock).mockResolvedValue(mockBook);
      (prismaService.borrow.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(service.returnBook('M001', 'JK-45')).rejects.toThrow(
        'This book is not borrowed by the member',
      );
    });
  });
});