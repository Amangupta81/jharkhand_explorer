# Jharkhand Explorer

A comprehensive Smart Digital Tourism Platform for exploring Jharkhand. This full-stack application connects tourists with local experiences through homestay bookings, local food discovery, and an intelligent AI chatbot guide powered by Gemini. Designed with a robust multi-role admin system, it offers a seamless experience for visitors, vendors, and administrators.

## Features

- **AI-Powered Chatbot**: A 24/7 intelligent guide (powered by Google Gemini) to assist tourists with queries, recommendations, and local insights.
- **Homestay Bookings**: Real-time discovery, booking, and management of local homestays. Geocoding integration helps tourists find nearby accommodations.
- **Local Food Discovery**: A rich interface displaying culinary highlights, best times to visit, and structured information about local specialties.
- **Dynamic Discovery Dashboard**: Real-time content management and personalized user profiles with database-persisted "save" functionality.
- **Multi-Role Admin System**: Comprehensive dashboards and secure routing for Super Admins, Homestay Vendors, and Food Vendors to manage their respective ecosystem data.

## Technology Stack

### Frontend
- React.js
- Vite
- Custom CSS (Glassmorphic designs, vibrant animations)
- Gemini SDK integration for AI Chatbot

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)

## Getting Started

### Prerequisites
- Node.js (v16.x or later)
- MongoDB running locally or a MongoDB Atlas URI
- Google Gemini API Key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Amangupta81/jharkhand_explorer.git
   ```

2. Navigate to the project directory:
   ```bash
   cd jharkhand_explorer
   ```

3. Configure Environment Variables:
   - Create a `.env` file in the `Backend` folder for your DB URI, JWT Secret, and port settings.
   - Create a `.env` file in the `Frontend` folder for your Gemini API key and Backend URL.

4. Install Backend Dependencies:
   ```bash
   cd Backend
   npm install
   ```

5. Install Frontend Dependencies:
   ```bash
   cd ../Frontend
   npm install
   ```

### Running the Application

1. Start the Backend server:
   ```bash
   cd Backend
   npm start
   ```

2. Start the Frontend development server:
   ```bash
   cd ../Frontend
   npm run dev
   ```

The frontend will usually run on `http://localhost:5173` and backend on `http://localhost:5000` depending on your `.env` configuration.
