# Transport Facility Management System

A comprehensive web application for employees to schedule, book, and manage carpooling rides within the company. Built with Angular 15 following best practices, clean code principles, and comprehensive unit testing.

## 📋 Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [Running Tests](#running-tests)
- [Project Structure](#project-structure)
- [Key Functionalities](#key-functionalities)
- [Design Decisions](#design-decisions)
- [Testing Coverage](#testing-coverage)
- [Build for Production](#build-for-production)

## ✨ Features

### Core Functionalities
- **Add New Ride**: Employees can schedule rides for the current day
- **Browse Available Rides**: View rides with time-based filtering (±60 minutes buffer)
- **Book Rides**: Reserve seats on available rides
- **Real-time Updates**: Automatic refresh when rides are added or booked
- **Smart Filtering**: Filter by vehicle type (Bike/Car) and time

### Business Rules Implemented
- ✅ Employee can only add one ride per day
- ✅ Rides are only for the current day
- ✅ Time matching with ±60 minutes buffer
- ✅ Employee cannot book their own ride
- ✅ Employee cannot book the same ride twice
- ✅ Vacant seats automatically updated on booking
- ✅ Unique employee ID validation

## 🛠 Technology Stack

- **Framework**: Angular 15.2.0
- **Language**: TypeScript 4.9.4
- **Forms**: Reactive Forms & Template-driven Forms
- **State Management**: RxJS Observables
- **Styling**: Custom SCSS (No CSS frameworks)
- **Testing**: Jasmine & Karma
- **Storage**: LocalStorage for data persistence

## 📦 Prerequisites

Before running this application, ensure you have the following installed:

- **Node.js**: v14.x or higher
- **npm**: v6.x or higher
- **Angular CLI**: v15.2.11

To install Angular CLI globally:
```bash
npm install -g @angular/cli@15.2.11
```

## 🚀 Installation

1. **Clone the repository** (if applicable):
```bash
git clone <repository-url>
cd transport_facility
```

2. **Install dependencies**:
```bash
npm install
```

This will install all required packages listed in `package.json`.

## 💻 Running the Application

### Development Server

1. **Start the development server**:
```bash
ng serve
```

2. **Open your browser** and navigate to:
```
http://localhost:4200/
```

The application will automatically reload if you change any source files.

### Alternative Port

If port 4200 is already in use, you can specify a different port:
```bash
ng serve --port 4300
```

### Open Automatically

To automatically open the browser:
```bash
ng serve --open
```

## 🧪 Running Tests

### Unit Tests

Run all unit tests:
```bash
ng test
```

This will:
- Execute all test suites via Karma
- Open a browser window showing test results
- Watch for file changes and re-run tests automatically

### Run Tests Once (CI/CD)

For continuous integration or single test run:
```bash
ng test --watch=false --browsers=ChromeHeadless
```

### Test Coverage

Generate code coverage report:
```bash
ng test --code-coverage --watch=false
```

Coverage report will be generated in `coverage/` directory.

### Test Statistics

The project includes **100+ unit tests** covering:
- ✅ RideService: 25+ tests
- ✅ AddRideComponent: 30+ tests
- ✅ AvailableRidesComponent: 35+ tests
- ✅ AppComponent: 20+ tests

## 📁 Project Structure

```
transport_facility/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── add-ride/
│   │   │   │   ├── add-ride.component.ts
│   │   │   │   ├── add-ride.component.html
│   │   │   │   ├── add-ride.component.scss
│   │   │   │   └── add-ride.component.spec.ts
│   │   │   └── available-rides/
│   │   │       ├── available-rides.component.ts
│   │   │       ├── available-rides.component.html
│   │   │       ├── available-rides.component.scss
│   │   │       └── available-rides.component.spec.ts
│   │   ├── models/
│   │   │   ├── ride.interface.ts
│   │   │   ├── vehicle-type.enum.ts
│   │   │   └── index.ts
│   │   ├── services/
│   │   │   ├── ride.service.ts
│   │   │   └── ride.service.spec.ts
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   ├── app.component.scss
│   │   ├── app.component.spec.ts
│   │   └── app.module.ts
│   ├── assets/
│   ├── styles.scss
│   └── index.html
├── package.json
├── tsconfig.json
├── angular.json
└── README.md
```

## 🎯 Key Functionalities

### 1. Add a New Ride

**Required Fields:**
- Employee ID (Mandatory, Unique per day, Alphanumeric)
- Vehicle Type (Bike or Car)
- Vehicle Number (Format: KA01AB1234)
- Vacant Seats (1-10)
- Time (HH:MM format)
- Pick-up Point (Minimum 3 characters)
- Destination (Minimum 3 characters)

**Validations:**
- Employee can add only one ride per day
- All fields are mandatory
- Vehicle number must match Indian format
- Real-time form validation with error messages

### 2. Pick/Book a Ride

**Features:**
- View all available rides in card-based layout
- Filter by time (±60 minutes from current/selected time)
- Filter by vehicle type (Bike/Car)
- See ride details: route, time, vacant seats, driver
- Book ride with employee ID

**Validations:**
- Cannot book own ride
- Cannot book same ride twice
- Vacant seats must be available
- Employee ID required for booking

### 3. Time Matching

- Automatic time-based filtering with ±60 minutes buffer
- Real-time clock synchronization
- Manual time selection for searching rides
- Clear visual indication of matching rides

### 4. Search/Filter

- **By Time**: Select specific time to find rides
- **By Vehicle Type**: Filter for Bike or Car
- **Combined Filters**: Use both filters simultaneously
- **Reset Filters**: Quick reset to default view

## 🎨 Design Decisions

### Architecture
- **Component-based**: Modular, reusable components
- **Service Layer**: Centralized business logic in RideService
- **Reactive Programming**: RxJS for state management
- **Separation of Concerns**: Clear separation between UI and logic

### Code Quality
- **DRY Principle**: No code repetition
- **Single Responsibility**: Each method has one purpose
- **Clean Code**: Meaningful names, proper documentation
- **Type Safety**: Full TypeScript typing

### Styling
- **No CSS Frameworks**: Pure custom SCSS as required
- **Modern Design**: Gradient backgrounds, smooth animations
- **Responsive**: Mobile-first approach
- **Accessibility**: Proper ARIA labels, keyboard navigation

### Data Persistence
- **LocalStorage**: Client-side data persistence
- **Session Management**: Automatic cleanup of old rides
- **Real-time Sync**: Observable pattern for updates

## 📊 Testing Coverage

### Service Tests (RideService)
- Add ride functionality
- Booking validation
- Time matching algorithm
- Employee ID uniqueness
- Vacant seats management
- LocalStorage persistence

### Component Tests
- Form validation
- User interactions
- Data binding
- Event handling
- UI rendering
- Error messages

### Integration Tests
- Component communication
- Service integration
- Navigation flow
- State management

## 🏗 Build for Production

### Create Production Build

```bash
ng build --configuration production
```

Build artifacts will be stored in `dist/transport-facility/` directory.

### Build Optimization

The production build includes:
- Ahead-of-Time (AOT) compilation
- Tree-shaking for smaller bundle size
- Minification and uglification
- Source maps for debugging

### Deploy

After building, deploy the contents of `dist/transport-facility/` to your web server.

## 🔧 Development Commands

| Command | Description |
|---------|-------------|
| `ng serve` | Start development server |
| `ng build` | Build the project |
| `ng test` | Run unit tests |
| `ng lint` | Lint the code |
| `ng generate component <name>` | Generate new component |
| `ng generate service <name>` | Generate new service |

## 📝 Code Conventions

- **TypeScript**: Strict mode enabled
- **Naming**: camelCase for variables, PascalCase for classes
- **Comments**: JSDoc style for public methods
- **Formatting**: 2 spaces indentation
- **Line Length**: Maximum 120 characters

## 🐛 Troubleshooting

### Port Already in Use
```bash
ng serve --port 4300
```

### Clear Node Modules
```bash
rm -rf node_modules package-lock.json
npm install
```

### Clear Browser Cache
- Press `Ctrl + Shift + Delete` (Windows/Linux)
- Press `Cmd + Shift + Delete` (Mac)
- Clear LocalStorage: Open DevTools → Application → Local Storage → Clear

## 🤝 Contributing

This is a coding challenge project. For any questions or issues, please refer to the evaluation criteria provided.

## 📄 License

This project is created as part of a coding assessment.

## 👨‍💻 Author

Created with ❤️ following Angular best practices and clean code principles.

---

**Note**: This application stores data in browser's LocalStorage. Data will persist across sessions but is limited to the current day's rides. Clear browser data to reset the application.
