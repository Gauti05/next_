"use client";

import { useState, useEffect } from "react";


const TypewriterText = ({ text }) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    setDisplayedText("");
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, 15); 
    
    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayedText}</span>;
};

export default function Home() {
  const [imdbId, setImdbId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [movieData, setMovieData] = useState(null);
  const [error, setError] = useState(null);
  const [sentiment, setSentiment] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!imdbId.trim()) return;

    setIsLoading(true);
    setIsAiLoading(true);
    setError(null);
    setMovieData(null);
    setSentiment(null);

    try {
      const apiKey = process.env.NEXT_PUBLIC_OMDB_API_KEY;
      const omdbRes = await fetch(`https://www.omdbapi.com/?i=${imdbId.trim()}&apikey=${apiKey}`);
      const omdbData = await omdbRes.json();

      if (omdbData.Response === "False") throw new Error(omdbData.Error || "Movie not found.");
      setMovieData(omdbData);
      setIsLoading(false); 

      const aiRes = await fetch(`/api/sentiment?imdbId=${imdbId.trim()}`);
      const aiData = await aiRes.json();
      
      if (aiRes.ok) {
        setSentiment(aiData);
      } else {
        setSentiment({ summary: "Failed to load AI insights.", classification: "Mixed" });
      }

    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    } finally {
      setIsAiLoading(false);
    }
  };

  const getBadgeColor = (classification) => {
    if (classification === "Positive") return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]";
    if (classification === "Negative") return "bg-red-500/20 text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]";
    return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30 shadow-[0_0_10px_rgba(234,179,8,0.2)]";
  };

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8 overflow-hidden relative">
     
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="max-w-4xl mx-auto mt-12 relative z-10">
        
        <div className="text-center mb-10">
          <h1 className="text-5xl font-extrabold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 animate-in slide-in-from-top-4 duration-700">
            AI Movie Insight Builder
          </h1>
          <p className="text-gray-400 text-lg">
            Enter an IMDb movie ID to generate real-time audience sentiment analysis.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto mb-16 relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <input
            type="text"
            value={imdbId}
            onChange={(e) => setImdbId(e.target.value)}
            placeholder="e.g., tt0133093"
            className="relative flex-1 px-5 py-4 rounded-xl bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-blue-500 transition-all text-lg shadow-inner"
            required
          />
          <button
            type="submit"
            disabled={isLoading}
            className="relative px-8 py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-300 text-lg shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)] hover:-translate-y-1"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Searching
              </span>
            ) : "Get Insights"}
          </button>
        </form>

        {error && (
          <div className="p-4 mb-8 bg-red-900/40 border border-red-500/50 rounded-xl text-red-200 text-center backdrop-blur-sm animate-in zoom-in-95 duration-300">
            {error}
          </div>
        )}

        {movieData && (
          <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 shadow-2xl flex flex-col md:flex-row gap-10 animate-in fade-in slide-in-from-bottom-8 duration-700 hover:border-gray-700 transition-colors">
            
          
            {movieData.Poster !== "N/A" && (
              <div className="w-full md:w-72 shrink-0 group perspective">
                <img 
                  src={movieData.Poster} 
                  alt={`${movieData.Title} poster`} 
                  className="w-full rounded-2xl shadow-2xl object-cover transition-all duration-500 group-hover:scale-[1.03] group-hover:-translate-y-2 group-hover:shadow-[0_20px_40px_rgba(37,99,235,0.2)] ring-1 ring-white/10"
                />
              </div>
            )}

            <div className="flex-1 flex flex-col">
              <h2 className="text-4xl font-black mb-3 tracking-tight">
                {movieData.Title} <span className="text-gray-500 text-2xl font-medium">({movieData.Year})</span>
              </h2>
              
              <div className="flex flex-wrap gap-3 mb-8">
                <span className="px-4 py-1.5 bg-yellow-500/10 text-yellow-400 text-sm font-bold rounded-full border border-yellow-500/20 shadow-sm flex items-center gap-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                  {movieData.imdbRating}
                </span>
                <span className="px-4 py-1.5 bg-gray-800 text-gray-300 text-sm font-semibold rounded-full border border-gray-700 shadow-sm">
                  {movieData.Runtime}
                </span>
                <span className="px-4 py-1.5 bg-blue-500/10 text-blue-400 text-sm font-semibold rounded-full border border-blue-500/20 shadow-sm">
                  {movieData.Genre.split(',')[0]}
                </span>
              </div>

              <div className="space-y-6 text-gray-300 mb-8 flex-1">
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Plot Summary</h4>
                  <p className="text-lg leading-relaxed text-gray-200">{movieData.Plot}</p>
                </div>
                
                {/* Interactive Cast Tags */}
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Starring</h4>
                  <div className="flex flex-wrap gap-2">
                    {movieData.Actors.split(',').map((actor, index) => (
                      <span key={index} className="px-3 py-1 bg-gray-800/50 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg border border-gray-700/50 transition-colors cursor-default text-sm">
                        {actor.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

             
              <div className="mt-auto p-6 bg-gradient-to-br from-gray-900 to-gray-950 rounded-2xl border border-gray-800 shadow-inner relative overflow-hidden group">
             
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/5 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]"></div>
                
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                  <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                  AI Audience Sentiment
                </h3>
                
                {isAiLoading ? (
                  <div className="animate-pulse space-y-3 py-1">
                    <div className="flex gap-2 mb-4">
                      <div className="h-6 w-20 bg-gray-800 rounded-full"></div>
                    </div>
                    <div className="h-2.5 bg-gray-800 rounded-full w-3/4"></div>
                    <div className="h-2.5 bg-gray-800 rounded-full w-5/6"></div>
                    <div className="h-2.5 bg-gray-800 rounded-full w-2/3"></div>
                  </div>
                ) : sentiment ? (
                  <div className="animate-in fade-in duration-500 relative z-10">
                    <div className="mb-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-sm font-bold rounded-full border ${getBadgeColor(sentiment.classification)}`}>
                        <span className="relative flex h-2 w-2">
                          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${sentiment.classification === 'Positive' ? 'bg-emerald-400' : sentiment.classification === 'Negative' ? 'bg-red-400' : 'bg-yellow-400'}`}></span>
                          <span className={`relative inline-flex rounded-full h-2 w-2 ${sentiment.classification === 'Positive' ? 'bg-emerald-500' : sentiment.classification === 'Negative' ? 'bg-red-500' : 'bg-yellow-500'}`}></span>
                        </span>
                        {sentiment.classification}
                      </span>
                    </div>
                    <p className="text-gray-200 text-base leading-relaxed border-l-2 border-blue-500/30 pl-4 py-1">
                  
                      <TypewriterText text={sentiment.summary} />
                      <span className="inline-block w-1.5 h-4 ml-1 bg-blue-500 animate-pulse"></span>
                    </p>
                  </div>
                ) : null}
              </div>

            </div>
          </div>
        )}

      </div>
    </main>
  );
}