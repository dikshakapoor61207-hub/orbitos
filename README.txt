OrbitOS - Student Timetable and Task Tracker
Stack: React (react-router-dom), Node.js + Express, SQLite3

Demo Login:
  Email:    demo@orbitos.app
  Password: demo123

--- RUN LOCALLY ---
1. Extract this folder.
2. Double-click run_project.bat (or run manually in 2 terminals):
   Terminal 1 (root):   npm install && node server/server.js
   Terminal 2 (client): cd client && npm install && npm start

--- DEPLOY LIVE ON RENDER (FREE) ---
1. Upload this extracted folder to a GitHub repository.
2. On render.com, click New + -> Web Service -> connect your GitHub repo.
3. Set:
   - Runtime:       Node
   - Build Command: npm run build
   - Start Command: npm start
4. Add Environment Variables:
   - NODE_ENV = production
   - JWT_SECRET = orbitos_prod_secret_2500331540049
5. Click Create Web Service.
