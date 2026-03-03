# AI Movie Insight Builder

A full-stack web application that fetches movie details, aggregates audience reviews, and utilizes Google's Gemini AI to generate a sentiment summary. Built for the Brew Hiring Assignment.

##  Live Demo
[Insert your Vercel Link Here]

## 💻 Tech Stack Rationale
* **Frontend/Backend:** Next.js (App Router). Chosen for its seamless ability to handle both client-side UI and secure server-side API routes within a single repository.
* **Language:** JavaScript. Given the estimated 8-10 hour timeline, standard JS was utilized to prioritize rapid feature delivery, clean logic, and avoid unnecessary TypeScript compilation overhead.
* **Styling:** Tailwind CSS. Allows for rapid, utility-first styling to achieve a modern, premium UI without bloated CSS files.
* **AI Provider:** Google Gemini API (gemini-2.5-flash). Highly performant for text summarization and classification based on structured JSON prompts.

## 🛠️ Local Setup Instructions
1. Clone the repository: `git clone [your-repo-link]`
2. Install dependencies: `npm install`
3. Create a `.env.local` file in the root directory and add the following keys:

NEXT_PUBLIC_OMDB_API_KEY=your_omdb_key
GEMINI_API_KEY=your_gemini_key
TMDB_API_TOKEN=your_tmdb_read_access_token



4. Run the development server: `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000)

##  Assumptions & Trade-offs
* **Review Retrieval:** Since OMDb does not provide audience reviews, the TMDB API was used as a secure, reliable source for audience sentiment data.
* **Fallback Strategy:** A network-level `try/catch` fallback is implemented in the Next.js API route. If a user's ISP blocks TMDB (a common issue), the system gracefully falls back to mock review data to ensure the AI summary and UI remain testable and functional.