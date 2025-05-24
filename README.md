🎓 No Dues Management System
A modern, role-based web application to automate and manage the No Dues Clearance process in educational institutions. This platform ensures accountability, transparency, and seamless communication between students, faculty, and the Head of Department (HOD).

🧩 Key Features
🔐 Secure Role-Based Access

Separate login portals for Students, Faculty, and HOD

✅ Submission Verification Workflow

Students submit status for:

Assignments

Lab Manuals

Presentations

Faculty members validate individual submissions

📋 Final Approval Process

HOD reviews verified submissions

HOD grants final clearance once all dues are approved

📨 Direct Faculty Notifications

Built-in messaging system to notify faculty of pending approvals

📊 Clean Dashboard Interface

Tailored views for each role

💡 Intuitive and Responsive UI

Built with React and Tailwind CSS for a modern look & feel

🛠️ Tech Stack
Category	Tools / Libraries
Frontend	React.js, Tailwind CSS, React Router
Backend	Node.js, Express.js, MongoDB (planned)
State Mgmt	Redux Toolkit
Utilities	Axios, React Toastify

🧪 Sample Login Credentials
Role	Email	Password
Student	rahul.sharma@example.com	khankhan
Faculty	faculty@example.com	khankhan
HOD	hod@example.com	khankhan

📁 Project Structure
bash
Copy
Edit
src/
├── components/       # Reusable UI components (buttons, cards, etc.)
├── pages/            # Login, dashboards, and role-specific views
├── redux/            # API config, slices, and store setup
│   ├── store.js
│   └── api.js        # Centralized base URL using Redux Toolkit Query
├── utils/            # Helper functions and constants
└── App.js            # Main application routes and role routing
⚙️ Installation & Setup
Clone the repository

bash
Copy
Edit
git clone https://github.com/aasim-ahmed/NoDuesManagementSystem.git
cd NoDuesManagementSystem
Install dependencies

bash
Copy
Edit
npm install
Configure environment variables
Create a .env file in the root with:

env
Copy
Edit
REACT_APP_BASE_URL=http://localhost:5500
Run the development server

bash
Copy
Edit
npm start
📌 Environment Configuration
Example .env:

env
Copy
Edit
REACT_APP_BASE_URL=http://localhost:5500
Ensure the backend is running on the specified base URL or update as needed.

🚀 Future Enhancements
🔒 OTP / Two-Factor Authentication

🧾 Exportable No Dues Certificates (PDF)

📩 Automated Email Notifications

📁 File Upload for Submission Proofs

🕵️‍♂️ Admin Role for Department-Wide Monitoring

🤝 Contributing
Contributions, issues, and feature requests are welcome!
If you'd like to contribute:

Fork the repository

Create your feature branch (git checkout -b feature/your-feature)

Commit your changes (git commit -m 'Add some feature')

Push to the branch (git push origin feature/your-feature)

Open a Pull Request

📝 License
This project is licensed under the MIT License.
See the LICENSE file for details.

📬 Contact
For any queries or suggestions, feel free to reach out:
📧 theaasim22@gmail.com
