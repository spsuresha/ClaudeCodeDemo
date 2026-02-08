# Expense Tracker

A modern, professional expense tracking web application built with Next.js 14, TypeScript, and Tailwind CSS. Track your personal finances with an intuitive interface, powerful filtering, and insightful analytics.

## Features

### Core Functionality
- **Add Expenses**: Create expenses with date, amount, category, and description
- **Edit & Delete**: Full CRUD operations for managing your expenses
- **Form Validation**: Client-side validation ensures data integrity
- **Data Persistence**: All data stored in browser localStorage

### Organization & Filtering
- **Smart Filters**: Filter by date range, category, and search term
- **Real-time Search**: Search expenses by description
- **Sorted Display**: Expenses automatically sorted by date (newest first)
- **Category System**: 6 predefined categories (Food, Transportation, Entertainment, Shopping, Bills, Other)

### Analytics & Insights
- **Dashboard Cards**:
  - Total spending across all expenses
  - Current month spending
  - Top spending category
- **Visual Charts**: Color-coded bar charts showing spending by category
- **Quick Stats**: At-a-glance statistics panel
- **Percentage Breakdown**: See what percentage each category represents

### Export & Reports
- **CSV Export**: Export filtered expenses to CSV format
- **Date-stamped Files**: Exported files include the date for easy organization

### Design & UX
- **Modern Interface**: Clean, professional design with intuitive navigation
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Visual Feedback**: Loading states, hover effects, and smooth transitions
- **Color-coded Categories**: Each category has a unique color for easy identification
- **Accessible**: Keyboard navigation support (ESC to close modals)

## Technology Stack

- **Next.js 14**: Latest App Router with server components
- **TypeScript**: Full type safety across the application
- **Tailwind CSS**: Utility-first styling with custom components
- **React Hooks**: Modern state management
- **localStorage**: Client-side data persistence

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm, yarn, or pnpm

### Installation

1. Navigate to the project directory:
```bash
cd expense-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

### Building for Production

```bash
npm run build
npm start
```

## Usage Guide

### Adding an Expense

1. Click the "Add Expense" button in the header
2. Fill in the form:
   - **Date**: Select the expense date (defaults to today)
   - **Amount**: Enter the expense amount (must be positive)
   - **Category**: Choose from 6 categories
   - **Description**: Add a brief description (minimum 3 characters)
3. Click "Add Expense" to save

### Editing an Expense

1. Find the expense in the list
2. Click the edit icon (pencil)
3. Modify the fields as needed
4. Click "Update Expense" to save changes

### Deleting an Expense

1. Find the expense in the list
2. Click the delete icon (trash)
3. Confirm deletion in the modal

### Filtering Expenses

Use the filter bar to narrow down your expenses:

- **Start Date**: Show expenses from this date onward
- **End Date**: Show expenses up to this date
- **Category**: Filter by specific category or show all
- **Search**: Search expense descriptions
- **Reset**: Clear all filters at once

### Exporting Data

1. Apply any filters you want (optional)
2. Click the "Export CSV" button in the header
3. The file will download with format: `expenses-YYYY-MM-DD.csv`

## Project Structure

```
expense-tracker/
├── app/
│   ├── layout.tsx          # Root layout with fonts and metadata
│   ├── page.tsx             # Main application page
│   └── globals.css          # Global styles
├── components/
│   ├── ui/
│   │   ├── Button.tsx       # Reusable button component
│   │   ├── Card.tsx         # Card container component
│   │   ├── Input.tsx        # Form input component
│   │   ├── Modal.tsx        # Modal dialog component
│   │   └── Select.tsx       # Dropdown select component
│   ├── Dashboard.tsx        # Summary cards component
│   ├── ExpenseForm.tsx      # Add/edit expense form
│   ├── ExpenseList.tsx      # Expense list with actions
│   ├── FilterBar.tsx        # Filter controls
│   └── SpendingChart.tsx    # Category breakdown chart
├── lib/
│   ├── storage.ts           # localStorage utilities
│   └── utils.ts             # Helper functions
└── types/
    └── index.ts             # TypeScript type definitions
```

## Key Components

### ExpenseForm
- Form validation with error messages
- Date picker with max date constraint
- Numeric input for amounts
- Textarea for descriptions
- Supports both add and edit modes

### ExpenseList
- Displays expenses in a clean card layout
- Edit and delete actions per expense
- Empty state for no expenses
- Color-coded category badges

### Dashboard
- Three summary cards showing key metrics
- Icons and color-coded backgrounds
- Current month dynamically displayed

### FilterBar
- Four filter options in a responsive grid
- Real-time filtering
- Reset button to clear all filters
- Search with clear button

### SpendingChart
- Horizontal bar chart visualization
- Percentage and amount display
- Color-coded by category
- Sorted by amount (highest first)

## Data Storage

The application uses browser localStorage to persist data:

- **Storage Key**: `expense-tracker-data`
- **Format**: JSON array of expense objects
- **Persistence**: Data survives page refreshes
- **Limitations**: Storage is per-browser and per-domain

To clear all data, you can:
1. Open browser DevTools
2. Go to Application > Local Storage
3. Delete the `expense-tracker-data` key

## Type Safety

Full TypeScript coverage with defined interfaces:

```typescript
interface Expense {
  id: string;
  date: string;
  amount: number;
  category: Category;
  description: string;
  createdAt: string;
  updatedAt: string;
}
```

## Browser Compatibility

- Chrome/Edge: 90+
- Firefox: 88+
- Safari: 14+
- Mobile browsers: iOS Safari 14+, Chrome Mobile 90+

## Development

### Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm start`: Start production server
- `npm run lint`: Run ESLint

### Code Style

The project follows Next.js and React best practices:
- Functional components with hooks
- TypeScript strict mode
- Client components marked with 'use client'
- Proper type imports with `import type`

## Future Enhancements

Potential features for future versions:
- Multiple currency support
- Recurring expenses
- Budget tracking and alerts
- Monthly/yearly comparison charts
- Tags system
- Receipt photo uploads
- Multi-user support with authentication
- Cloud data sync
- Import from bank statements
- Expense categories customization

## License

This project is provided as-is for personal and educational use.

## Support

For issues or questions, please refer to the project documentation or create an issue in the project repository.
