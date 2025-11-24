import { GoogleGenAI, Type } from "@google/genai";
import { StarData } from "../types";

// Helper to calculate 3D Cartesian coordinates from spherical astronomical coordinates
// Distance in Light Years
// Right Ascension (RA) in degrees (0-360)
// Declination (Dec) in degrees (-90 to +90)
const calculatePosition = (distance: number, ra: number, dec: number): [number, number, number] => {
  // Convert degrees to radians
  const raRad = (ra * Math.PI) / 180;
  const decRad = (dec * Math.PI) / 180;

  // Spherical to Cartesian conversion
  // x = r * cos(dec) * cos(ra)
  // y = r * sin(dec)   (Y is up in Three.js usually, but in astronomy Z is often 'up' relative to the celestial equator. 
  // We will map Y to Declination (up/down) and X/Z to the celestial plane for standard 3D viz)
  
  const x = distance * Math.cos(decRad) * Math.cos(raRad);
  const y = distance * Math.sin(decRad); // Up/Down relative to Earth's equator
  const z = distance * Math.cos(decRad) * Math.sin(raRad);

  return [x, y, z];
};

export const fetchStarData = async (): Promise<StarData[]> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate a dataset of 40 prominent real stars within 100 light-years of Earth. Exclude the Sun. Include a mix of spectral types.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING, description: "Common name in Chinese" },
              englishName: { type: Type.STRING, description: "Common name in English" },
              distance: { type: Type.NUMBER, description: "Distance from Earth in light years" },
              rightAscension: { type: Type.NUMBER, description: "Right Ascension in degrees (0-360)" },
              declination: { type: Type.NUMBER, description: "Declination in degrees (-90 to +90)" },
              spectralClass: { type: Type.STRING, description: "Stellar classification e.g. G2V" },
              color: { type: Type.STRING, description: "Approximate visual hex color code" },
              radius: { type: Type.NUMBER, description: "Radius relative to Sun (Sun=1)" },
              description: { type: Type.STRING, description: "Brief interesting fact in Chinese" }
            },
            required: ["id", "name", "englishName", "distance", "rightAscension", "declination", "spectralClass", "color", "radius", "description"]
          }
        }
      }
    });

    const rawData = response.text ? JSON.parse(response.text) : [];
    
    // Process data to add Cartesian coordinates
    const processedData: StarData[] = rawData.map((star: any) => ({
      ...star,
      position: calculatePosition(star.distance, star.rightAscension, star.declination)
    }));

    // Sort by distance
    return processedData.sort((a, b) => a.distance - b.distance);

  } catch (error) {
    console.error("Error fetching star data:", error);
    return [];
  }
};