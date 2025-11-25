// helpers/callGeminiNewsAPI.js
import fetch from "node-fetch";
import axios from "axios";
import { convert } from "html-to-text";
// Utility to clean Gemini response text
const cleanResponseText = (text) => {
  if (!text) return "";
  return text
    .replace(/\*\*/g, "")     // remove bold markers
    .replace(/```[\s\S]*?```/g, "") // remove code blocks
    .trim();
};

export const callGeminiNewsAPI = async (articleText) => {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
      console.warn("Gemini API key is not configured, using fallback response");
      return {
        success: true,
        content: "Demo summary: This article mentions some financial updates, possible policy changes, and market reactions. Add your Gemini API key for real AI-powered summaries."
      };
    }

    // Build summarization prompt
    const systemPrompt = `
You are PaisaBuddy AI. Summarize the following financial news article.

Focus ONLY on:
- Any changes in financial/monetary/tax/government rules or policy
- Any explicit tips, advice, or guidance
- Any market or sector impacts

Keep the summary short, clear, and plain text. Ignore fluff or irrelevant details.
    `;

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": process.env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\nARTICLE CONTENT:\n${articleText}` }]
          }
        ],
        generationConfig: {
          temperature: 0.5,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 512
        },
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.error || "Failed to get response from Gemini"
      };
    }

    const data = await response.json();
    console.log("Gemini News API response:", JSON.stringify(data, null, 2));

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      return {
        success: false,
        error: "Invalid response format from Gemini"
      };
    }

    let textContent = data.candidates[0].content.parts[0].text;
    textContent = cleanResponseText(textContent);

    return {
      success: true,
      content: textContent
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

export const summarizeArticleController = async (req, res) => {
  try {
    const { url } = req.body;
    console.log("Received URL:", url);

    if (!url) {
      return res.status(400).json({ message: "Article URL is required" });
    }

    // Fetch raw HTML
    const response = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8"
      }
    });
    const articleText = convert(response.data, { wordwrap: 130 });

    // Call Gemini helper
    const geminiResponse = await callGeminiNewsAPI(articleText);
    console.log("Gemini response:", geminiResponse);

    if (!geminiResponse.success) {
      return res.status(500).json({
        message: "Error summarizing article",
        error: geminiResponse.error
      });
    }

    res.json({ summary: geminiResponse.content });
  } catch (error) {
    console.error("Error summarizing article:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};
