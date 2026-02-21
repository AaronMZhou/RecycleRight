import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { itemText, imageBase64 } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const userContent: any[] = [
      {
        type: "text",
        text: `You are a waste classification expert. Classify the following item into exactly one category: "recycle", "trash", or "compost".

${itemText ? `Item description: "${itemText}"` : "Analyze the image provided."}

You MUST respond using the classify_item tool.`,
      },
    ];

    if (imageBase64) {
      userContent.push({
        type: "image_url",
        image_url: { url: imageBase64 },
      });
    }

    const body: any = {
      model: "google/gemini-3-flash-preview",
      messages: [
        {
          role: "system",
          content:
            "You are a waste sorting expert for a university campus recycling program. Be accurate, concise, and helpful. Consider local recycling rules (US municipal programs). If unsure, lean toward trash to avoid contamination.",
        },
        { role: "user", content: userContent },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "classify_item",
            description: "Classify a waste item into recycle, trash, or compost",
            parameters: {
              type: "object",
              properties: {
                category: {
                  type: "string",
                  enum: ["recycle", "trash", "compost"],
                  description: "The waste category",
                },
                confidence: {
                  type: "number",
                  description: "Confidence between 0.0 and 1.0",
                },
                label: {
                  type: "string",
                  description: "Short label for the item, e.g. 'Plastic Bottle'",
                },
                explanation: {
                  type: "string",
                  description: "1-2 sentence explanation of why this classification",
                },
                followUpQuestion: {
                  type: "string",
                  description: "Optional follow-up question if classification is ambiguous, e.g. 'Is it food-soiled?'",
                },
                followUpYesCategory: {
                  type: "string",
                  enum: ["recycle", "trash", "compost"],
                  description: "Category if user answers yes to follow-up",
                },
                followUpYesExplanation: {
                  type: "string",
                  description: "Explanation if user answers yes",
                },
              },
              required: ["category", "confidence", "label", "explanation"],
              additionalProperties: false,
            },
          },
        },
      ],
      tool_choice: { type: "function", function: { name: "classify_item" } },
    };

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI classification failed");
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) throw new Error("No tool call in AI response");

    const result = JSON.parse(toolCall.function.arguments);

    // Normalize the response
    const classificationResult: any = {
      category: result.category,
      confidence: Math.min(1, Math.max(0, result.confidence)),
      label: result.label,
      explanation: result.explanation,
    };

    if (result.followUpQuestion) {
      classificationResult.followUp = {
        question: result.followUpQuestion,
        yesCategory: result.followUpYesCategory || "trash",
        yesExplanation: result.followUpYesExplanation || "Based on your answer, this item should go elsewhere.",
      };
    }

    return new Response(JSON.stringify(classificationResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("classify error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Classification failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
