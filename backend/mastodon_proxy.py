"""
Simple FastAPI proxy to fetch real Mastodon posts
Bypasses CORS restrictions by making server-side requests
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import httpx
from typing import Optional

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/account/{instance}/{username}")
async def get_account_posts(instance: str, username: str):
    """
    Fetch account info and latest posts from a Mastodon instance
    """
    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            # Strategy 1: Try account lookup endpoint (most reliable)
            lookup_url = f"https://{instance}/api/v1/accounts/lookup"
            params = {"acct": username}
            
            print(f"🔍 Looking up {username}@{instance} via lookup endpoint")
            lookup_response = await client.get(lookup_url, params=params)
            
            if lookup_response.status_code == 200:
                account = lookup_response.json()
                print(f"✅ Found account via lookup: {account['acct']} (ID: {account['id']})")
                
                # Fetch latest posts
                statuses_url = f"https://{instance}/api/v1/accounts/{account['id']}/statuses"
                statuses_params = {
                    "limit": 5,
                    "exclude_replies": True,
                    "exclude_reblogs": True
                }
                
                statuses_response = await client.get(statuses_url, params=statuses_params)
                
                if statuses_response.status_code == 200:
                    posts = statuses_response.json()
                    print(f"✅ Fetched {len(posts)} posts for {account['acct']}")
                    
                    return {
                        "account": {
                            "id": account["id"],
                            "username": account["username"],
                            "acct": account["acct"],
                            "displayName": account.get("display_name", account["username"]),
                            "avatar": account["avatar"],
                            "url": account["url"],
                            "followersCount": account.get("followers_count", 0),
                            "note": account.get("note", ""),
                        },
                        "latestPost": {
                            "id": posts[0]["id"],
                            "content": posts[0]["content"],
                            "url": posts[0]["url"],
                            "createdAt": posts[0]["created_at"],
                            "mediaAttachments": posts[0].get("media_attachments", []),
                            "favouritesCount": posts[0].get("favourites_count", 0),
                            "reblogsCount": posts[0].get("reblogs_count", 0),
                        } if posts else None
                    }
            
            # Strategy 2: Try v2 search API
            search_url = f"https://{instance}/api/v2/search"
            params = {
                "q": username,
                "type": "accounts",
                "limit": 5,
                "resolve": True
            }
            
            print(f"🔄 Searching for {username}@{instance} via v2 search")
            search_response = await client.get(search_url, params=params)
            
            if search_response.status_code == 200:
                search_data = search_response.json()
                
                if search_data.get("accounts"):
                    # Find exact match or use first result
                    account = None
                    for acc in search_data["accounts"]:
                        if acc["username"].lower() == username.lower():
                            account = acc
                            break
                    
                    if not account:
                        account = search_data["accounts"][0]
                    
                    print(f"✅ Found account via v2 search: {account['acct']} (ID: {account['id']})")
                    
                    # Fetch latest posts
                    statuses_url = f"https://{instance}/api/v1/accounts/{account['id']}/statuses"
                    statuses_params = {
                        "limit": 5,
                        "exclude_replies": True,
                        "exclude_reblogs": True
                    }
                    
                    statuses_response = await client.get(statuses_url, params=statuses_params)
                    
                    if statuses_response.status_code == 200:
                        posts = statuses_response.json()
                        print(f"✅ Fetched {len(posts)} posts for {account['acct']}")
                        
                        return {
                            "account": {
                                "id": account["id"],
                                "username": account["username"],
                                "acct": account["acct"],
                                "displayName": account.get("display_name", account["username"]),
                                "avatar": account["avatar"],
                                "url": account["url"],
                                "followersCount": account.get("followers_count", 0),
                                "note": account.get("note", ""),
                            },
                            "latestPost": {
                                "id": posts[0]["id"],
                                "content": posts[0]["content"],
                                "url": posts[0]["url"],
                                "createdAt": posts[0]["created_at"],
                                "mediaAttachments": posts[0].get("media_attachments", []),
                                "favouritesCount": posts[0].get("favourites_count", 0),
                                "reblogsCount": posts[0].get("reblogs_count", 0),
                            } if posts else None
                        }
            
            raise HTTPException(status_code=404, detail=f"Account {username}@{instance} not found")
            
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail=f"Timeout connecting to {instance}")
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting Mastodon proxy server on http://localhost:8001")
    uvicorn.run(app, host="0.0.0.0", port=8001)

