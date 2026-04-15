# Library Management System (Backend Test)

This project is a backend implementation for a library system based on the given test case requirements.

---

## Tech Stack

* NestJS
* PostgreSQL (Database)
* Prisma (ORM)
* Swagger (API Documentation)
* Jest (Unit Testing)

---

## Requirements Implementation

### Members can borrow books with conditions:

* Maximum **2 books per member**
* A book **cannot be borrowed if already borrowed**
* Member **cannot borrow if under penalty**

### Member returns book with conditions:

* Book must be **borrowed by the member**
* If returned after **more than 7 days**:

  * Member gets **3 days penalty**
  * Penalized members cannot borrow

### Check Books:

* Show all books
* Show available stock
* Borrowed books are **not counted in stock**

### Check Members:

* Show all members
* Show number of borrowed books per member

---

## Mock Data

### Books

```json
[
  { "code": "JK-45", "title": "Harry Potter", "author": "J.K Rowling", "stock": 1 },
  { "code": "SHR-1", "title": "A Study in Scarlet", "author": "Arthur Conan Doyle", "stock": 1 },
  { "code": "TW-11", "title": "Twilight", "author": "Stephenie Meyer", "stock": 1 },
  { "code": "HOB-83", "title": "The Hobbit", "author": "J.R.R. Tolkien", "stock": 1 },
  { "code": "NRN-7", "title": "The Lion, the Witch and the Wardrobe", "author": "C.S. Lewis", "stock": 1 }
]
```

### Members

```json
[
  { "code": "M001", "name": "Angga" },
  { "code": "M002", "name": "Ferry" },
  { "code": "M003", "name": "Putri" }
]
```

---

## 🔗 API Documentation

Swagger UI available at:

http://localhost:3000/api

---

## API Endpoints

### Books

* `GET /books` → get all books with available stock

### Members

* `GET /members` → get all members with borrowed count

### Borrow

* `POST /borrow`

```json
{
  "memberCode": "M001",
  "bookCode": "JK-45"
}
```

---

### Return

* `POST /return`

```json
{
  "memberCode": "M001",
  "bookCode": "JK-45"
}
```

---

## Setup & Run

```bash
npm install
```

Create `.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/library_db"
```

```bash
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

---

## Run Test

```bash
npm run test
```

---

## Project Structure

```
src/
  books/
  members/
  borrow/
  prisma/
```

# Algorithm

This folder contains solutions for algorithm test cases:

1. Reverse string with number preserved
2. Longest word in a sentence
3. Count query occurrences
4. Matrix diagonal difference