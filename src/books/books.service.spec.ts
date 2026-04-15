import { Test, TestingModule } from '@nestjs/testing';
import { BooksService } from './books.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BooksService', () => {
  let service: BooksService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        {
          provide: PrismaService,
          useValue: {
            book: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return books with available stock (excluding borrowed)', async () => {
      
      const mockBooks = [
        {
          id: 1,
          code: 'JK-45',
          title: 'Harry Potter',
          author: 'J.K Rowling',
          stock: 1,
          borrows: [
            {
              id: 'borrow-1',
              returnedAt: null, // Masih dipinjam
            },
          ],
        },
        {
          id: 2,
          code: 'SHR-1',
          title: 'A Study in Scarlet',
          author: 'Arthur Conan Doyle',
          stock: 1,
          borrows: [], // Tidak ada yang dipinjam
        },
      ];

      jest.spyOn(prisma.book, 'findMany').mockResolvedValue(mockBooks);

      const result = await service.findAll();

      expect(result).toEqual([
        {
          code: 'JK-45',
          title: 'Harry Potter',
          author: 'J.K Rowling',
          stock: 0, // 1 - 1 borrowed = 0 available
        },
        {
          code: 'SHR-1',
          title: 'A Study in Scarlet',
          author: 'Arthur Conan Doyle',
          stock: 1, // 1 - 0 borrowed = 1 available
        },
      ]);
    });

    it('should return empty array if no books', async () => {
      jest.spyOn(prisma.book, 'findMany').mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });

    it('should correctly calculate available stock with multiple borrows', async () => {
      const mockBooks = [
        {
          id: 1,
          code: 'HOB-83',
          title: 'The Hobbit',
          author: 'J.R.R. Tolkien',
          stock: 3,
          borrows: [
            { id: 'borrow-1', returnedAt: null },
            { id: 'borrow-2', returnedAt: null },
          ],
        },
      ];

      jest.spyOn(prisma.book, 'findMany').mockResolvedValue(mockBooks);

      const result = await service.findAll();

      expect(result[0].stock).toBe(1); // 3 - 2 borrowed = 1 available
    });
  });

  describe('findOne', () => {
    it('should return one book by id', async () => {
      const mockBook = {
        id: 1,
        code: 'JK-45',
        title: 'Harry Potter',
        author: 'J.K Rowling',
        stock: 1,
      };

      jest.spyOn(prisma.book, 'findUnique').mockResolvedValue(mockBook);

      const result = await service.findOne('1');

      expect(result).toEqual(mockBook);
      expect(prisma.book.findUnique).toHaveBeenCalledWith({
        where: { id: 1 }, // Convert string to number
      });
    });

    it('should return null if book not found', async () => {
      jest.spyOn(prisma.book, 'findUnique').mockResolvedValue(null);

      const result = await service.findOne('999');

      expect(result).toBeNull();
    });
  });
});