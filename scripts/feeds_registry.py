"""The Chaos feed registry.

All URLs below were checked as public RSS/Atom feeds on 2026-12-21.
Edit this list to configure ingestion; the fetcher parses RSS and Atom generically.
"""

FEEDS = [
    # ---------------- AI news / research / practical AI ----------------
    {"id": "openai-news", "source": "OpenAI", "url": "https://openai.com/news/rss.xml", "category": "AI News", "tags": ["OpenAI", "AI"], "kind": "ai"},
    {"id": "deepmind-blog", "source": "Google DeepMind", "url": "https://deepmind.google/blog/rss.xml", "category": "AI News", "tags": ["DeepMind", "research"], "kind": "ai"},
    {"id": "huggingface-blog", "source": "Hugging Face", "url": "https://huggingface.co/blog/feed.xml", "category": "AI News", "tags": ["Hugging Face", "open source AI"], "kind": "ai"},
    {"id": "nvidia-blog", "source": "NVIDIA Blog", "url": "https://blogs.nvidia.com/feed/", "category": "AI News", "tags": ["NVIDIA", "AI infrastructure"], "kind": "ai"},
    {"id": "mit-tech-ai", "source": "MIT Technology Review", "url": "https://www.technologyreview.com/topic/artificial-intelligence/feed", "category": "AI News", "tags": ["AI policy", "research"], "kind": "ai"},
    {"id": "techcrunch-ai", "source": "TechCrunch AI", "url": "https://techcrunch.com/category/artificial-intelligence/feed/", "category": "AI News", "tags": ["AI industry", "startups"], "kind": "ai"},
    {"id": "arstechnica-ai", "source": "Ars Technica AI", "url": "https://arstechnica.com/ai/feed/", "category": "AI News", "tags": ["AI policy", "technology"], "kind": "ai"},
    {"id": "tldr-ai", "source": "TLDR AI", "url": "https://tldr.tech/api/rss/ai", "category": "AI News", "tags": ["AI news", "roundup"], "kind": "ai"},
    {"id": "latent-space", "source": "Latent Space", "url": "https://latent.space/feed", "category": "AI News", "tags": ["AI engineering", "LLM"], "kind": "ai"},
    {"id": "import-ai", "source": "Import AI", "url": "https://importai.substack.com/feed", "category": "AI News", "tags": ["AI policy", "research"], "kind": "ai"},
    {"id": "aws-ml-blog", "source": "AWS Machine Learning", "url": "https://aws.amazon.com/blogs/machine-learning/feed/", "category": "AI News", "tags": ["AWS", "ML", "cloud"], "kind": "ai"},
    {"id": "microsoft-research", "source": "Microsoft Research", "url": "https://www.microsoft.com/en-us/research/feed/", "category": "AI News", "tags": ["research", "AI"], "kind": "ai"},

    # ---------------- Software / dev / architecture / security ----------------
    {"id": "dotnet-blog", "source": "Microsoft .NET Blog", "url": "https://devblogs.microsoft.com/dotnet/feed/", "category": "Software & Dev", "tags": [".NET", "C#"], "kind": "dev"},
    {"id": "react-blog", "source": "React Blog", "url": "https://react.dev/rss.xml", "category": "Software & Dev", "tags": ["React", "frontend"], "kind": "dev"},
    {"id": "typescript-blog", "source": "TypeScript Blog", "url": "https://devblogs.microsoft.com/typescript/feed/", "category": "Software & Dev", "tags": ["TypeScript", "frontend"], "kind": "dev"},
    {"id": "github-blog", "source": "GitHub Blog", "url": "https://blog.github.com/feed/", "category": "Software & Dev", "tags": ["GitHub", "open source"], "kind": "dev"},
    {"id": "stackoverflow-blog", "source": "Stack Overflow Blog", "url": "https://stackoverflow.blog/feed/", "category": "Software & Dev", "tags": ["developers", "career"], "kind": "dev"},
    {"id": "mozilla-hacks", "source": "Mozilla Hacks", "url": "https://hacks.mozilla.org/feed/", "category": "Software & Dev", "tags": ["web", "browser"], "kind": "dev"},
    {"id": "netflix-tech", "source": "Netflix Technology Blog", "url": "https://netflixtechblog.com/feed", "category": "Software & Dev", "tags": ["architecture", "distributed systems"], "kind": "dev"},
    {"id": "dropbox-tech", "source": "Dropbox Tech Blog", "url": "https://dropbox.tech/feed", "category": "Software & Dev", "tags": ["infrastructure", "mobile"], "kind": "dev"},
    {"id": "stripe-blog", "source": "Stripe Blog", "url": "https://stripe.com/blog/feed.rss", "category": "Software & Dev", "tags": ["payments", "engineering"], "kind": "dev"},
    {"id": "cloudflare-blog", "source": "Cloudflare Blog", "url": "https://blog.cloudflare.com/rss/", "category": "Software & Dev", "tags": ["infrastructure", "security"], "kind": "dev"},
    {"id": "docker-blog", "source": "Docker Blog", "url": "https://www.docker.com/feed/", "category": "Software & Dev", "tags": ["DevOps", "containers"], "kind": "dev"},
    {"id": "kubernetes-blog", "source": "Kubernetes Blog", "url": "https://kubernetes.io/feed.xml", "category": "Software & Dev", "tags": ["Kubernetes", "cloud"], "kind": "dev"},
    {"id": "python-insider", "source": "Python Insider", "url": "https://blog.python.org/feeds/posts/default?alt=rss", "category": "Software & Dev", "tags": ["Python", "language"], "kind": "dev"},
    {"id": "django-weblog", "source": "Django Weblog", "url": "https://www.djangoproject.com/rss/weblog/", "category": "Software & Dev", "tags": ["Django", "backend"], "kind": "dev"},
    {"id": "jetbrains-blog", "source": "JetBrains Blog", "url": "https://blog.jetbrains.com/feed/", "category": "Software & Dev", "tags": ["developer tools", "IDE"], "kind": "dev"},
    {"id": "infoq", "source": "InfoQ", "url": "https://feed.infoq.com/", "category": "Software & Dev", "tags": ["architecture", "engineering"], "kind": "dev"},
    {"id": "martinfowler", "source": "martinfowler.com", "url": "https://martinfowler.com/feed.atom", "category": "Software & Dev", "tags": ["architecture", "engineering"], "kind": "dev"},
    {"id": "microsoft-dev-blog", "source": "Microsoft Developer Blog", "url": "https://devblogs.microsoft.com/feed/", "category": "Software & Dev", "tags": ["Microsoft", "developer"], "kind": "dev"},
    {"id": "aws-blog", "source": "AWS Blog", "url": "https://aws.amazon.com/blogs/aws/feed/", "category": "Software & Dev", "tags": ["AWS", "cloud"], "kind": "dev"},
    {"id": "webdev-blog", "source": "web.dev", "url": "https://web.dev/static/blog/feed.xml", "category": "Software & Dev", "tags": ["web", "performance"], "kind": "dev"},
    {"id": "smashing-magazine", "source": "Smashing Magazine", "url": "https://www.smashingmagazine.com/feed/", "category": "Software & Dev", "tags": ["frontend", "UX"], "kind": "dev"},
    {"id": "css-tricks", "source": "CSS-Tricks", "url": "https://css-tricks.com/feed/", "category": "Software & Dev", "tags": ["CSS", "frontend"], "kind": "dev"},

    # ---------------- YouTube channels ----------------
    {"id": "yt-openai", "source": "OpenAI (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCXZCJLdBC09xxGZ6gcdrc6A", "category": "AI Launches", "tags": ["OpenAI", "launch"], "kind": "youtube"},
    {"id": "yt-anthropic", "source": "Anthropic (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCrDwWp7EBBv4NwvScIpBDOA", "category": "AI Launches", "tags": ["Anthropic", "Claude"], "kind": "youtube"},
    {"id": "yt-deepmind", "source": "Google DeepMind (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCP7jMXSY2xbc3KCAE0MHQ-A", "category": "AI Launches", "tags": ["DeepMind", "research"], "kind": "youtube"},
    {"id": "yt-google-developers", "source": "Google for Developers (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UC_x5XG1OV2P6uZZ5FSM9Ttw", "category": "Tech Talks", "tags": ["Google", "developer"], "kind": "youtube"},
    {"id": "yt-microsoft", "source": "Microsoft (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCFtEEv80fQVKkD4h1PF-Xqw", "category": "Tech Talks", "tags": ["Microsoft", "keynote"], "kind": "youtube"},
    {"id": "yt-microsoft-developer", "source": "Microsoft Developer (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCsMica-v34Irf9KVTh6xx-g", "category": "Tech Talks", "tags": ["Microsoft", "developer"], "kind": "youtube"},
    {"id": "yt-dotnet", "source": ".NET (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCvtT19MZW8dq5Wwfu6B0oxw", "category": "Tech Talks", "tags": [".NET", "C#"], "kind": "youtube"},
    {"id": "yt-ai-engineer", "source": "AI Engineer (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCLKPca3kwwd-B59HNr-_lvA", "category": "AI Launches", "tags": ["AI engineering", "agents"], "kind": "youtube"},
    {"id": "yt-react-conf", "source": "React Conf (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCz5vTaEhvh7dOHEyd1efcaQ", "category": "Tech Talks", "tags": ["React", "conference"], "kind": "youtube"},
    {"id": "yt-nvidia", "source": "NVIDIA (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCHuiy8bXnmK5nisYHUd1J5g", "category": "AI Launches", "tags": ["NVIDIA", "AI infrastructure"], "kind": "youtube"},
    {"id": "yt-huggingface", "source": "Hugging Face (YouTube)", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCHlNU7kIZhRgSbhHvFoy72w", "category": "AI Launches", "tags": ["Hugging Face", "open models"], "kind": "youtube"},

    # ---------------- Podcast feeds ----------------
    {"id": "pod-lex", "source": "Lex Fridman Podcast", "url": "https://lexfridman.com/feed/podcast/", "category": "Podcasts", "tags": ["interviews", "AI", "technology"], "kind": "podcast"},
    {"id": "pod-twiml", "source": "TWIML AI Podcast", "url": "https://feeds.megaphone.fm/MLN2155636147", "category": "Podcasts", "tags": ["AI", "machine learning"], "kind": "podcast"},
    {"id": "pod-practical-ai", "source": "Practical AI", "url": "https://feeds.transistor.fm/practical-ai-machine-learning-data-science-llm", "category": "Podcasts", "tags": ["AI", "practical"], "kind": "podcast"},
    {"id": "pod-no-priors", "source": "No Priors", "url": "https://feeds.megaphone.fm/nopriors", "category": "Podcasts", "tags": ["AI", "founders"], "kind": "podcast"},
    {"id": "pod-dwarkesh", "source": "Dwarkesh Podcast", "url": "https://www.dwarkesh.com/feed", "category": "Podcasts", "tags": ["interviews", "technology"], "kind": "podcast"},
    {"id": "pod-hard-fork", "source": "Hard Fork", "url": "https://feeds.simplecast.com/6HKOhNgS", "category": "Podcasts", "tags": ["technology", "news"], "kind": "podcast"},
    {"id": "pod-changelog", "source": "The Changelog", "url": "https://changelog.com/podcast/feed", "category": "Podcasts", "tags": ["open source", "developers"], "kind": "podcast"},
    {"id": "pod-js-party", "source": "JS Party", "url": "https://changelog.com/jsparty/feed", "category": "Podcasts", "tags": ["JavaScript", "frontend"], "kind": "podcast"},
    {"id": "pod-software-engineering-daily", "source": "Software Engineering Daily", "url": "https://softwareengineeringdaily.com/feed/", "category": "Podcasts", "tags": ["software", "engineering"], "kind": "podcast"},
    {"id": "pod-syntax", "source": "Syntax", "url": "https://feeds.megaphone.fm/FSI1483080183", "category": "Podcasts", "tags": ["JavaScript", "frontend"], "kind": "podcast"},
    {"id": "pod-darknet-diaries", "source": "Darknet Diaries", "url": "https://podcast.darknetdiaries.com/", "category": "Podcasts", "tags": ["security", "storytelling"], "kind": "podcast"},
]
