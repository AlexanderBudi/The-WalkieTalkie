import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

window.addEventListener('newCapturedImage', async (e) => {
  const customEvent = e;
  const { index, url: capturedImageUrl } = customEvent.detail;
  const s = index * 50;
  
  // Find the corresponding landmark image
  const landmarkImg = document.querySelector(`img[alt="Landmark ${s}"]`);
  if (!landmarkImg) {
    console.log(`No landmark image found for s=${s}`);
    displayAIResult(`Waiting for landmark image ${s}...`, "neutral");
    return;
  }
  
  const landmarkImageUrl = landmarkImg.src;
  
  displayAIResult(`Analyzing path (comparing image ${index} with landmark ${s})...`, "neutral");
  
  // Now we need to fetch both images and convert them to base64
  try {
    console.log("Fetching captured image base64...");
    const capturedBase64 = await fetchImageAsBase64(capturedImageUrl);
    console.log("Fetching landmark image base64...");
    const landmarkBase64 = await fetchImageAsBase64(landmarkImageUrl);
    
    console.log("Calling Gemini API...");
    // Call Gemini API
    let response;
    try {
      response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            { text: "Compare these two images. Are they showing the same path/location? Generate a similarity score between 0 and 100. If the similarity score is more than 70%, return exactly 'You are on the correct path'. If the similarity score is below 70%, return exactly 'You are on the wrong path'. Only return the statement, nothing else." },
            { inlineData: { data: capturedBase64, mimeType: "image/jpeg" } },
            { inlineData: { data: landmarkBase64, mimeType: "image/jpeg" } }
          ]
        }
      });
    } catch (apiError) {
      console.error("Gemini API call failed:", apiError);
      throw new Error("Gemini API call failed: " + apiError.message);
    }
    
    console.log("Gemini API response received.");
    const resultText = response.text?.trim() || "Error generating response";
    
    // Display the result
    if (resultText.toLowerCase().includes("correct")) {
      displayAIResult(resultText, "success");
    } else if (resultText.toLowerCase().includes("wrong")) {
      displayAIResult(resultText, "error");
    } else {
      displayAIResult(resultText, "neutral");
    }
    
  } catch (error) {
    console.error("Error comparing images:", error);
    displayAIResult("Error comparing images. See console.", "error");
  }
});

async function fetchImageAsBase64(url) {
  if (url.startsWith('data:')) {
    return url.split(',')[1];
  }
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const blob = await response.blob();
    return await blobToBase64(blob);
  } catch (e) {
    console.log("Direct fetch failed, trying proxy 1 for", url, e.message);
    try {
      // Try with allorigins /get (returns JSON with base64 contents)
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error(`Proxy 1 HTTP error! status: ${response.status}`);
      const data = await response.json();
      if (data.contents && data.contents.startsWith('data:')) {
        return data.contents.split(',')[1];
      }
      throw new Error("Proxy 1 did not return a valid data URL");
    } catch (e2) {
      console.log("Proxy 1 failed, trying proxy 2 for", url, e2.message);
      try {
        // Try with corsproxy
        const proxyUrl2 = `https://corsproxy.io/?${encodeURIComponent(url)}`;
        const response = await fetch(proxyUrl2);
        if (!response.ok) throw new Error(`Proxy 2 HTTP error! status: ${response.status}`);
        const blob = await response.blob();
        return await blobToBase64(blob);
      } catch (e3) {
        console.log("Proxy 2 failed, trying proxy 3 for", url, e3.message);
        try {
          // Try with codetabs
          const proxyUrl3 = `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`;
          const response = await fetch(proxyUrl3);
          if (!response.ok) throw new Error(`Proxy 3 HTTP error! status: ${response.status}`);
          const blob = await response.blob();
          return await blobToBase64(blob);
        } catch (e4) {
          console.log("Proxy 3 failed, trying proxy 4 for", url, e4.message);
          try {
            // Try with thingproxy
            const proxyUrl4 = `https://thingproxy.freeboard.io/fetch/${url}`;
            const response = await fetch(proxyUrl4);
            if (!response.ok) throw new Error(`Proxy 4 HTTP error! status: ${response.status}`);
            const blob = await response.blob();
            return await blobToBase64(blob);
          } catch (e5) {
            console.error("All proxies failed for", url, e5.message);
            throw new Error(`Failed to fetch image due to CORS or network issues. Please ensure the image URL supports CORS. URL: ${url}`);
          }
        }
      }
    }
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      const base64data = result.split(',')[1];
      resolve(base64data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function displayAIResult(text, status) {
  let resultBox = document.getElementById("ai-result-box");
  if (!resultBox) {
    resultBox = document.createElement("div");
    resultBox.id = "ai-result-box";
    
    // Insert it after the captured gallery
    const galleryContainer = document.getElementById("captured-gallery-container");
    if (galleryContainer && galleryContainer.parentNode) {
      galleryContainer.parentNode.insertBefore(resultBox, galleryContainer.nextSibling);
    } else {
      document.body.appendChild(resultBox);
    }
  }
  
  resultBox.className = "w-[300px] max-w-sm sm:max-w-md border sm:border-2 border-black rounded-lg p-2 sm:p-3 shadow-lg mt-4 text-center font-bold text-sm sm:text-base transition-colors duration-300";
  
  resultBox.innerText = text;
  
  if (status === "success") {
    resultBox.classList.add("text-green-700", "bg-green-100");
    resultBox.classList.remove("text-red-700", "bg-red-100", "text-gray-700", "bg-gray-100");
  } else if (status === "error") {
    resultBox.classList.add("text-red-700", "bg-red-100");
    resultBox.classList.remove("text-green-700", "bg-green-100", "text-gray-700", "bg-gray-100");
  } else {
    resultBox.classList.add("text-gray-700", "bg-gray-100");
    resultBox.classList.remove("text-green-700", "bg-green-100", "text-red-700", "bg-red-100");
  }
}
