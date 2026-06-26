# 🌍 TripScout Backend

TripScout Backend provides the REST API and server-side functionality for the TripScout application. It handles client requests, business logic, and communication with the database.

## 🚀 Features

- RESTful API
- Express.js server
- User authentication (if implemented)
- Destination management
- JSON data handling
- CORS enabled
- Environment variable support

## 🛠️ Technologies Used

- Node.js
- Express.js
- JavaScript
- CORS
- dotenv

## 📁 Project Structure

```
backend/
│── app.js
│── package.json
│── package-lock.json
│── routes/
│── controllers/
│── models/
│── .env
```

## ⚙️ Installation

Clone the repository:

```bash
git clone https://github.com/Bhautik1212/Backend-TripScout.git
```

Navigate to the project directory:

```bash
cd Backend-TripScout
```

Install dependencies:

```bash
npm install
```

Create a `.env` file and configure your environment variables.

Example:

```env
PORT=5000
```

Run the server:

```bash
npm start
```

or

```bash
node app.js
```

## 🌐 API

The backend serves REST API endpoints used by the TripScout Frontend.

Example:

```
GET /
```

or

```
GET /api/...
```

(depending on your implemented routes)

## 👨‍💻 Author

**Bhautik Zanzrukiya**

GitHub: https://github.com/Bhautik1212

## 📄 License

This project is developed for learning and academic purposes.
