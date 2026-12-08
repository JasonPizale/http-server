# Chirpy

Chirpy is a small social media API built with TypeScript, Express, and PostgreSQL. It allows users to create accounts, log in, post short messages called chirps, and interact with other users.

The project was built as part of the Boot.dev Backend Developer Path, and gave me hands-on experience building a backend API, working with databases, and implementing user authentication.

## Features

- Create user accounts and log in
- Secure password hashing with Argon2
- JWT authentication and refresh tokens
- Create, retrieve, and delete chirps
- Filter chirps by author
- Sort chirps by creation date
- Update user account information
- Upgrade users to Chirpy Red through authenticated webhooks
- PostgreSQL database with Drizzle ORM
- API key authentication for webhook requests

## Tech Stack

- TypeScript
- Node.js
- Express
- PostgreSQL
- Drizzle ORM
- Argon2
- JSON Web Tokens (JWT)
- Vitest

## Getting Started

### Prerequisites

You'll need the following installed:

- Node.js
- PostgreSQL
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/JasonPizale/http-server.git
cd http-server
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the root directory and add the following:

```env
DB_URL=postgres://username:password@localhost:5432/chirpy
PORT=8080
PLATFORM=dev
JWT_SECRET=your_jwt_secret
POLKA_KEY=your_polka_api_key
```

Replace the example values with your own local configuration.

### Running the Server

Start the development server:

```bash
npm run dev
```

The API will be available at:

`http://localhost:8080`

### Running Tests

Run the test suite with:

```bash
npm test
```
