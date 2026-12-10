import asyncio
import json
from crawl4ai import AsyncWebCrawler
from openai import OpenAI

# Initialize your DeepSeek client
client = OpenAI(
    api_key="sk-99240146b5ab4ba6b3caad6a382bee5d",
    base_url="https://api.deepseek.com"
)

def extract_sales_data(markdown_text: str) -> dict:
    """Passes the cleaned webpage markdown to DeepSeek for structured extraction."""
    system_prompt = """
    You are a temporal ETL worker for a Pune-first shopping app.
    Review the following webpage markdown and extract any UPCOMING sales windows and associated bank offers.
    Ignore expired sales.
    
    Output strictly as JSON matching this schema:
    {
      "platform_or_brand": "string",
      "upcoming_sales": [
        {
          "sale_name": "string",
          "start_date": "YYYY-MM-DD or unknown",
          "end_date": "YYYY-MM-DD or unknown"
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
            # Truncate markdown to fit context window if necessary
            {"role": "user", "content": markdown_text[:15000]} 
        ],
        response_format={"type": "json_object"}
    )
    
    return json.loads(response.choices[0].message.content)

async def main():
    target_url = "https://example.com/offers" # Replace with a real brand or mall offers page
    print(f"Starting browser engine to scrape: {target_url}...")
    
    # Crawl4AI handles the JavaScript rendering and returns clean markdown
    async with AsyncWebCrawler(verbose=True) as crawler:
        result = await crawler.arun(url=target_url)
        
        if not result.markdown:
            print("Failed to retrieve content.")
            return
            
        print("Page scraped successfully! Passing clean Markdown to DeepSeek...")
        
        # Pass the extracted markdown to your LLM for structuring
        structured_data = extract_sales_data(result.markdown)
        
        print("\n--- Extracted Temporal Sale Data ---")
        print(json.dumps(structured_data, indent=2))
        
        # Here, you would write code to insert this into your MongoDB temporal_offers collection

if __name__ == "__main__":
    asyncio.run(main())