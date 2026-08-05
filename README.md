SimplifAI
An accessible, full-stack educational platform driven by an adaptive Socratic AI agent. SimplifAI is designed to optimize the learning experience for neurodivergent students by breaking down complex study materials into interactive, digestible formats.

Built rapidly during a 48-hour hackathon, this platform leverages a custom RAG (Retrieval-Augmented Generation) pipeline to transform user-uploaded documents into dynamic, context-aware study aids.

🚀 Key Features
Custom RAG Pipeline: Parses and processes user-uploaded documents with clean context handling to ensure highly accurate information retrieval.

Dynamic Study Generation: Automatically converts dense document context into interactive flashcards and visual mind maps.

Adaptive Socratic AI: An intelligent agent that guides users through their materials using the Socratic method, promoting active recall and deeper understanding rather than simply providing direct answers.

Accessible UI & Neurodivergent Optimization:

Integrated Web Speech API (TTS) for seamless audio-based learning.

KaTeX integration for clean, readable rendering of complex mathematical and scientific formulas.

Built-in Pomodoro workflow to assist users with focus, pacing, and time management.

🛠️ Technical Architecture
AI & Data Handling: Custom RAG pipeline, Gemini API integration, Context Handling, Prompt Engineering.

Frontend & Accessibility: Web Speech API (Text-to-Speech), KaTeX UI rendering.

Environment: Node.js

⚙️ Run Locally
Prerequisites: Node.js

1. Clone the repository

Bash
git clone [your-github-repo-url]
cd [your-repository-name]
2. Install dependencies

Bash
npm install
3. Environment Variables
Create a .env.local file in the root directory and set your Gemini API key:

Plaintext
GEMINI_API_KEY=your_api_key_here
4. Run the app

Bash
npm run dev
💻 Usage
Start the local development server using the commands above.

Upload a PDF, text file, or study document via the main dashboard.

The RAG pipeline will parse the context, allowing you to interact with the Socratic agent, generate flashcards, or initiate a Pomodoro study session based on the uploaded material.
