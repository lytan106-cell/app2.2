# **App Name**: Invoice Manager

## Core Features:

- Firebase User & Configuration Management: Handles user authentication (login/logout) via Firebase Auth and securely stores user-specific Google Drive Folder IDs in a Firebase database for tailored content access.
- High-Performance Google Drive Metadata Engine: Efficiently fetches and in-memory caches metadata (filename, update date) for hundreds of thousands of PDF invoices from Google Drive API v3, optimized for rapid retrieval and minimal API calls to achieve target load times.
- Instant Search & Dynamic Filtering: Provides a responsive search interface with sub-2ms results for filenames using in-memory indexed data, along with quick filtering by document update dates (Today, Yesterday, This Week, This Month, All).
- Virtualized Document List (60 FPS): Displays an interactable list of invoices with full filename and updated date, ensuring buttery-smooth 60 FPS scrolling performance even with 1,000,000+ entries using virtualized rendering and minimal DOM updates.
- AI-Powered Quick Invoice Summary Tool: Leverages an AI tool during the PDF preview process to intelligently extract and display crucial invoice details (e.g., invoice number, total amount, vendor, date) as a concise summary for efficient mobile review.
- Mobile-Optimized PDF Previewer: Integrates a full-screen, touch-friendly overlay modal for PDF document preview with smooth zoom, intuitive navigation, and a clear close button for an optimal mobile experience.
- Multi-File Selection & Secure Web Share: Allows users to select multiple invoice PDFs, providing clear visual checkboxes, and securely shares actual PDF files via the Web Share API. The share button automatically hides if more than 3 files are chosen.

## Style Guidelines:

- Primary Color: Professional and stable deep blue (#396FAD), conveying trust and efficiency. This will be used for interactive elements, headlines, and key branding accents.
- Background Color: A subtle, light grey-blue (#EBEFF2) to provide a clean and calm canvas, enhancing readability and minimizing eye strain for document-heavy interactions.
- Accent Color: A vibrant yet clean turquoise (#28BCCE) used sparingly for important calls-to-action, alerts, and to draw attention to selected items, offering a modern contrast to the primary palette.
- Font Family: 'Inter' (sans-serif) for all text elements, chosen for its modern, highly legible, and versatile qualities suitable for both headlines and dense body content across various screen sizes.
- Use a consistent set of minimal, outline-style icons to maintain a clean aesthetic and ensure clarity. Icons should be clear and easily understood, supporting the mobile-first approach.
- Implement a mobile-first, responsive layout focusing on clear hierarchy and ample whitespace. Content blocks should be well-spaced for touch optimization and easy scanning of information, adapting fluidly across devices.
- Incorporate subtle, high-performance animations for state changes (e.g., loading indicators, modal transitions, list item updates). Animations should feel instant and smooth (60 FPS target) to enhance user experience without adding perceived delay.