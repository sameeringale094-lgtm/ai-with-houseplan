import { GoogleGenAI, Type } from "@google/genai";
import { PlanData, UserInput } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateConstructionPlan = async (input: UserInput): Promise<PlanData> => {
  const ai = getClient();
  
  const roomRequirements = input.selectedRooms && input.selectedRooms.length > 0
    ? `Required Rooms to Include: ${input.selectedRooms.join(', ')}.`
    : "Standard family home rooms.";

  const prompt = `
    Act as a senior architect and quantity surveyor. Create a detailed house plan for a plot of land with dimensions 
    ${input.length} x ${input.width} ${input.unit}. 
    Number of floors: ${input.floors}.
    Style: ${input.style}.
    
    ${roomRequirements}
    
    Specific requirements: ${input.requirements || "Standard layout"}.

    TASKS:
    1. Calculate the total buildable area.
    2. Provide a detailed list of rooms for the PRIMARY layout, with dimensions and areas.
    3. GENERATE 10 DISTINCT ALTERNATIVE LAYOUT CONCEPTS for this same plot size. 
       - These should be conceptual variations (e.g., "Central Hall Plan", "Rear Kitchen Plan", "Vastu Compliant", "Privacy Focused", "Open Deck Layout", etc.).
       - Each variation must have a name, a brief description of how the flow works, and a key feature.
    
    IMPORTANT FORMATTING:
    - Return 'totalArea' and 'area' values as pure numbers if possible, or strictly "Number Unit".
    - Return 'dimensions' strictly as "Length x Width" (e.g., "12 x 10") without unit suffixes if possible.
    - All values must correspond to the requested unit: ${input.unit}.
    
    ESTIMATE MATERIAL REQUIREMENTS:
    Provide a generic estimation of major construction materials needed (e.g., Cement, Steel/Rebar, Sand, Bricks/Blocks, Aggregates, Paint, Flooring Tiles) with approximate quantities suitable for this specific total built-up area and number of floors.
    
    Provide an estimated total construction cost range (generic currency units or USD).
    Provide key construction tips for this specific layout.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          totalArea: { type: Type.STRING, description: "Total floor area (number only preferably)" },
          architecturalStyle: { type: Type.STRING },
          estimatedCostRange: { type: Type.STRING, description: "Estimated cost range in USD" },
          summary: { type: Type.STRING, description: "A brief architectural summary of the layout flow" },
          rooms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                dimensions: { type: Type.STRING, description: "Dimensions in 'L x W' format (numbers only)" },
                area: { type: Type.STRING, description: "Area value (number only)" },
                description: { type: Type.STRING, description: "Purpose or placement of the room" },
              }
            }
          },
          materialRequirements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                material: { type: Type.STRING, description: "Name of the material (e.g., Cement)" },
                quantity: { type: Type.STRING, description: "Estimated quantity with units (e.g., 500 bags)" },
                estimatedCost: { type: Type.STRING, description: "Rough estimated cost allocation or price range" }
              }
            }
          },
          constructionTips: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, description: "e.g., Foundation, Roofing, Electrical" },
                tip: { type: Type.STRING }
              }
            }
          },
          layoutVariations: {
            type: Type.ARRAY,
            description: "List of 10 alternative layout concepts",
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Name of the layout concept (e.g. Open Concept)" },
                description: { type: Type.STRING, description: "Brief explanation of the layout flow" },
                keyFeature: { type: Type.STRING, description: "The main selling point (e.g. Large Living Area)" }
              }
            }
          }
        }
      }
    }
  });

  if (!response.text) {
    throw new Error("Failed to generate plan data.");
  }

  const result = JSON.parse(response.text) as PlanData;
  // Inject the source unit into the plan data so we can convert it later
  result.unit = input.unit;
  
  return result;
};

export const generateBlueprintImage = async (input: UserInput): Promise<string> => {
  const ai = getClient();

  const roomList = input.selectedRooms && input.selectedRooms.length > 0
    ? input.selectedRooms.join(', ')
    : "standard living areas";

  const prompt = `
    A professional architectural floor plan blueprint (2D top-down view) for a house 
    with dimensions ${input.length} ${input.unit} by ${input.width} ${input.unit}.
    Style: ${input.style}.
    The blueprint should be high contrast, white lines on a classic blue blueprint background, 
    showing clear room divisions for a ${input.floors}-story house.
    
    The layout MUST include: ${roomList}.
    
    Clean, technical drawing style.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        { text: prompt }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "4:3",
      }
    }
  });

  // Extract base64 image
  let base64Image = "";
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      base64Image = part.inlineData.data;
      break;
    }
  }

  if (!base64Image) {
    throw new Error("No image was generated.");
  }

  return `data:image/png;base64,${base64Image}`;
};

export const generate3DView = async (input: UserInput, viewType: 'isometric' | 'cutaway' | 'exterior' = 'cutaway'): Promise<string> => {
  const ai = getClient();

  const roomList = input.selectedRooms && input.selectedRooms.length > 0
    ? input.selectedRooms.join(', ')
    : "standard living areas";

  let prompt = "";

  if (viewType === 'isometric') {
    prompt = `
      A high-quality 3D Floor Plan Render (Isometric View) for a ${input.floors}-story house (${input.length}x${input.width} ${input.unit}).
      Style: ${input.style}.
      
      CRITICAL: Show "walls up" but roof removed. View from top-down angle.
      Ensure EACH AND EVERY WALL partition is clearly visible.
      Show the layout of: ${roomList}.
      Floor textures: Wood/Tile. Wall color: White/Neutral.
      Lighting: Bright, even studio lighting to show the entire layout clearly.
    `;
  } else if (viewType === 'exterior') {
    prompt = `
      A photorealistic Exterior Architectural Render of a ${input.floors}-story house.
      Dimensions: ${input.length}x${input.width} ${input.unit}.
      Style: ${input.style}.
      
      View: Front perspective (Human eye level).
      Show: Facade design, entrance, windows, roof structure, and basic landscaping.
      Lighting: Golden hour sunlight.
    `;
  } else {
    // Default Cutaway
    prompt = `
      A photorealistic 3D architectural cutaway render (isometric section) of a modern ${input.floors}-story house.
      Dimensions: ${input.length} ${input.unit} x ${input.width} ${input.unit}.
      Style: ${input.style}.
      
      The cutaway view should slice through the building to reveal the interior layout including rooms like ${roomList}.
      Show furniture placement and depth.
      Lighting: Natural daylight, soft shadows.
    `;
  }

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        { text: prompt }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "4:3",
      }
    }
  });

  // Extract base64 image
  let base64Image = "";
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      base64Image = part.inlineData.data;
      break;
    }
  }

  if (!base64Image) {
    throw new Error("No 3D image was generated.");
  }

  return `data:image/png;base64,${base64Image}`;
};
