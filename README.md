# URL Shortener - Full Stack Application

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies directly (no virtual environment needed):
```bash
pip install -r requirements.txt
```

3. Run the backend server:
```bash
python main.py
```

The backend will be available at `http://localhost:8000`

4. Run backend tests:
```bash
python -m pytest -v
```

---

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

4. Run frontend tests:
```bash
npm test
```

---

## Usage

1. Start the backend server (port 8000)
2. Start the frontend server (port 3000)
3. Open your browser to `http://localhost:3000`
4. Enter a URL to shorten
5. You can now use a shortened URL!
6. You can view your shortened URLs history by clicking the "View All URLs History" Button
7. You can also delete a shortened URL by clicking on the delete button next to the shortened URL

---

## API Endpoints

- `POST /api/shorten` - Create a shortened URL
- `GET /{short_code}` - Redirect to original URL
- `GET /api/urls` - Get all URLs (with pagination)
- `DELETE /api/urls/{short_code}` - Delete a URL

---

## Project Structure

```
url_shortener/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── utils.py
│   ├── requirements.txt
│   └── tests/      
│       ├── conftest.py
│       ├── test_main.py
│       ├── test_database.py
│       └── test_utils.py
│
└── frontend/
    ├── src/
    │   ├── App.tsx
    │   ├── App.css
    │   ├── index.tsx
    │   ├── index.css
    │   ├── App.test.tsx
    │   └── components/
    │       ├── ErrorPage.tsx
    │       ├── Footer.tsx
    │       ├── Header.tsx
    │       ├── LoadingSpinner.tsx
    │       ├── Message.tsx
    │       ├── ResultDisplay.tsx
    │       ├── URLForm.tsx
    │       └── URLListModal.tsx
    ├── public/
    │   └── index.html
    ├── package.json
    └── tsconfig.json
```

---

## Author
Built by Tal
