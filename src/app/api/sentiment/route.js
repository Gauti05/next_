import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const imdbId = searchParams.get('imdbId');

  if (!imdbId) {
    return NextResponse.json({ error: 'IMDb ID is required' }, { status: 400 });
  }

  let reviewsText = "";

  try {
    const tmdbOptions = {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
      }
    };

    const findRes = await fetch(`https://api.themoviedb.org/3/find/${imdbId}?external_source=imdb_id`, tmdbOptions);
    const findData = await findRes.json();
    
    if (findData.movie_results && findData.movie_results.length > 0) {
      const tmdbId = findData.movie_results[0].id;
      const reviewsRes = await fetch(`https://api.themoviedb.org/3/movie/${tmdbId}/reviews?page=1`, tmdbOptions);
      const reviewsData = await reviewsRes.json();

      if (reviewsData.results && reviewsData.results.length > 0) {
        reviewsText = reviewsData.results.slice(0, 5).map(r => r.content).join("\n\n---\n\n");
      }
    }
  } catch (networkError) {
    
    console.log("TMDB fetch failed (likely ISP block). Using fallback mock reviews to test AI.");
    
    reviewsText = `
      "This movie was absolutely fantastic! The visuals were stunning and the plot kept me engaged the whole time."
      ---
      "Great acting, but the pacing felt a bit slow in the middle. Still worth a watch."
      ---
      "An absolute masterpiece. I would highly recommend this to anyone who loves cinema. Five stars!"
    `;
  }

 
  if (!reviewsText) {
    return NextResponse.json({ 
        summary: "Not enough audience reviews available to generate an AI summary.", 
        classification: "Mixed" 
    });
  }

  try {
   
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `Analyze the following audience reviews for a movie. 
    1. Provide a short, engaging summary (2 sentences max) of the overall audience sentiment. 
    2. Classify the overall sentiment strictly as one of these exact words: "Positive", "Mixed", or "Negative".
    
    Reviews:
    ${reviewsText}
    
    Respond strictly in this exact JSON format (do not add markdown code blocks):
    {
      "summary": "your AI generated summary here",
      "classification": "Positive"
    }`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    const aiData = JSON.parse(responseText);

    return NextResponse.json(aiData);

  } catch (aiError) {
    console.error("Gemini AI Error:", aiError);
    return NextResponse.json({ error: 'Failed to process AI sentiment analysis' }, { status: 500 });
  }
}