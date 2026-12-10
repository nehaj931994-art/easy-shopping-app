import json
import sys
from ddgs import DDGS
from openai import OpenAI

# Initialize DeepSeek client
client = OpenAI(
    api_key="sk-99240146b5ab4ba6b3caad6a382bee5d",
    base_url="https://api.deepseek.com"
)

def fetch_web_sales_data():
    """Automates web searching for upcoming sales in online hubs and Pune stores."""
    search_queries = [
        "upcoming sales calendar Myntra Ajio Flipkart 2026",
        "Phoenix Marketcity Pune upcoming offers sales 2026",
        "Lifestyle Shoppers Stop Westside Pune sale offers 2026"
    ]
    
    raw_snippets = []
    
    # Using the new DDGS library
    with DDGS() as ddgs:
        for query in search_queries:
            print(f"Searching web for: '{query}'...")
            try:
                # max_results is used instead of limiting manually
                results = ddgs.text(query, max_results=4)
                if results:
                    for item in results:
                        raw_snippets.append(f"Title: {item.get('title', '')}\nSnippet: {item.get('body', '')}")
            except Exception as e:
                print(f"Search failed for '{query}': {e}")
                
    return "\n\n".join(raw_snippets)

def extract_calendar_with_deepseek(web_data: str) -> dict:
    """Uses DeepSeek to parse raw web search snippets into clean JSON."""
    system_prompt = """
    You are a temporal ETL worker for a Pune-first shopping app.
    Review the search snippets provided and extract UPCOMING sales windows and bank offers.
    
    Output strictly as JSON matching this structure:
    {
      "online_sales": [
        {
          "platform": "string",
          "sale_name": "string",
          "dates": "string"
        }
      ],
      "offline_pune_sales": [
        {
          "store_or_mall": "string",
          "sale_name": "string",
          "dates": "string"
        }
      ],
      "bank_offers": [
        {
          "bank": "HDFC / SBI / ICICI / Axis",
          "offer_details": "string"
        }
      ]
    }
    """
    
    response = client.chat.completions.create(
        model="deepseek-chat",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": web_data}
        ],
        response_format={"type": "json_object"}
    )
    
    return json.loads(response.choices[0].message.content)

if __name__ == "__main__":
    print("=== Automated Sales Calendar Extractor ===\n")
    
    scraped_text = fetch_web_sales_data()
    
    # Failsafe: check if DuckDuckGo blocked us
    if not scraped_text.strip():
        print("\n❌ Error: No search results were retrieved. DuckDuckGo might be rate-limiting your connection.")
        sys.exit(1)
        
    print("\nSearch complete! Processing data with DeepSeek...\n")
    
    extracted_json = extract_calendar_with_deepseek(scraped_text)
    
    print("--- Extracted Sales Calendar JSON ---")
    print(json.dumps(extracted_json, indent=2))