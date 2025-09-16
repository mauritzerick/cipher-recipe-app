# Recipe App

_Angular take-home exercise created by **Mauritz Erick** for **Cipher Sports**._

A simple Angular application for searching and viewing recipes using TheMealDB API.

## Features

- Search recipes by name
- View recipe details including ingredients and instructions
- Load more results with pagination
- Responsive design
- Server-side rendering (SSR) support

## Prerequisites

- Node.js (version 18 or higher)
- npm (version 9 or higher)

## Setup Instructions

1. Clone the repository:
```bash
git clone <repository-url>
cd recipe-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:4200`.

## Development

### Running in Development Mode

```bash
npm start
# or
ng serve
```

This will start the development server with hot reload enabled.

### Running with SSR (Server-Side Rendering)

```bash
npm run dev:ssr
# or
ng serve --ssr
```

This will start the application with server-side rendering enabled.

### Building for Production

```bash
npm run build
# or
ng build
```

For SSR build:
```bash
npm run build:ssr
# or
ng build --ssr
```

## Testing

### Running All Tests

```bash
npm test
# or
ng test
```

### Running Tests in Watch Mode

```bash
npm run test:watch
# or
ng test --watch
```

### Running Specific Test Files

```bash
# Run only the demo tests
npm test -- --include="**/demo-tests.spec.ts" --watch=false

# Run only component tests
npm test -- --include="**/*.component.spec.ts" --watch=false

# Run only service tests
npm test -- --include="**/*.service.spec.ts" --watch=false
```

### Test Coverage

```bash
npm run test:coverage
# or
ng test --code-coverage
```

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── models/
│   │   │   ├── recipe.ts
│   │   │   └── mealdb.types.ts
│   │   └── services/
│   │       └── recipe.service.ts
│   ├── pages/
│   │   ├── home/
│   │   │   ├── home.component.ts
│   │   │   ├── home.component.html
│   │   │   └── home.component.spec.ts
│   │   ├── results/
│   │   │   ├── results.component.ts
│   │   │   ├── results.component.html
│   │   │   └── results.component.spec.ts
│   │   └── recipe-detail/
│   │       ├── recipe-detail.component.ts
│   │       ├── recipe-detail.component.html
│   │       └── recipe-detail.component.spec.ts
│   ├── shared/
│   ├── styles/
│   │   └── _mixins.scss
│   ├── app.component.ts
│   ├── app.routes.ts
│   └── app.config.ts
├── styles.scss
└── index.html
```

## API Integration

This application uses [TheMealDB API](https://www.themealdb.com/api.php) to fetch recipe data.

## Technologies:

- Angular 19
- TypeScript
- RxJS
- Angular Router
- Angular Forms
- Angular SSR
- TheMealDB API

## Available Scripts

- `npm start` - Start development server
- `npm run dev:ssr` - Start development server with SSR
- `npm run build` - Build for production
- `npm run build:ssr` - Build for production with SSR
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage
- `npm run lint` - Run linting
- `npm run e2e` - Run end-to-end tests

## Troubleshooting

### Common Issues

1. **Dependencies not installed**: Make sure to run `npm install` before starting the application.

2. **Tests failing**: Ensure all dependencies are installed and try running `npm test` again.

