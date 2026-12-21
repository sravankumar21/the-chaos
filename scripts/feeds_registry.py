"""Small, calm feed registry for The Chaos.

Only a few high-signal public feeds are configured. The goal is a short daily
read, not an exhaustive news firehose.
"""

FEEDS = [
    # AI — only practical/major sources
    {"id": "openai-news", "source": "OpenAI", "url": "https://openai.com/news/rss.xml", "category": "AI News", "tags": ["OpenAI"], "kind": "ai"},
    {"id": "deepmind-blog", "source": "Google DeepMind", "url": "https://deepmind.google/blog/rss.xml", "category": "AI News", "tags": ["DeepMind"], "kind": "ai"},
    {"id": "huggingface-blog", "source": "Hugging Face", "url": "https://huggingface.co/blog/feed.xml", "category": "AI News", "tags": ["open models"], "kind": "ai"},
    {"id": "latent-space", "source": "Latent Space", "url": "https://latent.space/feed", "category": "AI News", "tags": ["AI engineering"], "kind": "ai"},

    # Software & Dev — only core developer sources
    {"id": "dotnet-blog", "source": "Microsoft .NET Blog", "url": "https://devblogs.microsoft.com/dotnet/feed/", "category": "Software & Dev", "tags": [".NET"], "kind": "dev"},
    {"id": "react-blog", "source": "React Blog", "url": "https://react.dev/rss.xml", "category": "Software & Dev", "tags": ["React"], "kind": "dev"},
    {"id": "github-blog", "source": "GitHub Blog", "url": "https://blog.github.com/feed/", "category": "Software & Dev", "tags": ["GitHub"], "kind": "dev"},
    {"id": "cloudflare-blog", "source": "Cloudflare Blog", "url": "https://blog.cloudflare.com/rss/", "category": "Software & Dev", "tags": ["infrastructure"], "kind": "dev"},

    # YouTube — shortlist only
    {"id": "yt-openai", "source": "OpenAI (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCXZCJLdBC09xxGZ6gcdrc6A", "category": "AI Launches", "tags": ["launch"], "kind": "youtube"},
    {"id": "yt-dotnet", "source": ".NET (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCvtT19MZW8dq5Wwfu6B0oxw", "category": "Tech Talks", "tags": [".NET"], "kind": "youtube"},

    # Podcasts — shortlist only
    {"id": "pod-lex", "source": "Lex Fridman Podcast", "url": "https://lexfridman.com/feed/podcast/", "category": "Podcasts", "tags": ["interviews"], "kind": "podcast"},
    {"id": "pod-changelog", "source": "The Changelog", "url": "https://changelog.com/podcast/feed", "category": "Podcasts", "tags": ["open source"], "kind": "podcast"},
]
