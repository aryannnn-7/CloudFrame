# CloudFrame

A cloud-based file processing and storage solution with a modern web interface.

## 📚 Tech Stack

### Frontend
- **HTML5** - Markup structure
- **CSS3** - Styling and responsive design
- **JavaScript** - Client-side functionality and interactions

### Backend
- **Node.js** - Runtime environment
- **AWS Lambda** - Serverless compute (zip-it processor and presigner functions)
- **AWS S3** - Cloud storage and file management

## 📁 Project Structure

```
CloudFrame/
├── frontend/
│   ├── index.html       # Main application UI
│   ├── app.js          # Client-side logic
│   └── styles.css      # Styling
├── backend/
│   ├── package.json    # Dependencies and configuration
│   ├── zip-it.js       # File compression utility
│   ├── presigner/
│   │   └── index.js    # AWS S3 URL presigner function
│   └── processor/
│       └── index.js    # File processing Lambda function
└── Documentation files
    ├── CloudFrame_Implementation_Plan.md
    ├── CloudFrame_Frontend_Documentation.md
    └── CloudFrame_Learners_Lab_Setup_Guide.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- AWS account with S3 access
- AWS CLI configured with credentials

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/DhwannyaP/CloudFrame.git
   cd CloudFrame
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Configure environment variables**
   - Set up AWS credentials
   - Configure S3 bucket settings

4. **Deploy backend functions**
   ```bash
   npm run deploy
   ```

5. **Serve the frontend**
   - Open `frontend/index.html` in a web browser, or
   - Use a local server: `python -m http.server` (then navigate to `frontend/`)

## 🎯 Features

- **File Upload & Storage** - Upload files to cloud storage
- **File Compression** - Zip multiple files for easy download
- **URL Presigning** - Secure temporary access to stored files
- **Responsive UI** - Works on desktop and mobile devices

## 📖 Documentation

- [Implementation Plan](CloudFrame_Implementation_Plan.md) - Architecture and design decisions
- [Frontend Documentation](CloudFrame_Frontend_Documentation.md) - UI/UX details
- [Setup Guide](CloudFrame_Learners_Lab_Setup_Guide.md) - Step-by-step lab instructions

## 📝 License

This project is part of the CloudFrame learning initiative.

## 👤 Author

**DhwannyaP**

---

For detailed setup instructions and lab exercises, refer to the documentation files included in this repository.
