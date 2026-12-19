# Graph Report - app_module  (2026-04-29)

## Corpus Check
- 40 files · ~63,720 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 57 nodes · 61 edges · 17 communities detected
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]

## God Nodes (most connected - your core abstractions)

## Surprising Connections (you probably didn't know these)
- `AgentController` --injects--> `SupabaseService`  [EXTRACTED]
   →   _Bridges community 10 → community 2_
- `ProductController` --injects--> `SupabaseService`  [EXTRACTED]
   →   _Bridges community 8 → community 2_
- `SupabaseService` --implements--> `uploadFile()`  [EXTRACTED]
   →   _Bridges community 2 → community 9_
- `SupabaseService` --implements--> `deleteFile()`  [EXTRACTED]
   →   _Bridges community 2 → community 3_
- `SupabaseService` --implements--> `toDisplayUrl()`  [EXTRACTED]
   →   _Bridges community 2 → community 4_

## Communities

### Community 0 - "Community 0"
Cohesion: 0.0
Nodes (14): 1763397838217_Dip_Sarker.png, 1764594388367_Dip_Sarker.png, 1764594488713_Dip_Sarker.png, 1764594660474_Dip_Sarker.png, 1764594884124_Dip_Sarker.png, 1764595020032_Dip_Sarker.png, 1764595145848_Dip_Sarker.png, 1764595254965_Dip_Sarker.png (+6 more)

### Community 1 - "Community 1"
Cohesion: 0.0
Nodes (8): Deployment Guide, Supabase Integration Summary, JWT Cookie Settings, README, Render Deployment, SUPABASE_SERVICE_ROLE_KEY, Supabase Storage Setup, SUPABASE_URL

### Community 2 - "Community 2"
Cohesion: 0.0
Nodes (5): createClient Call, SUPABASE_ANON_KEY, SUPABASE_BUCKET_NAME, SupabaseClient, SupabaseService

### Community 3 - "Community 3"
Cohesion: 0.0
Nodes (5): deleteFile(), getFileInfo(), getPublicUrl(), testConnection(), uploads Bucket

### Community 4 - "Community 4"
Cohesion: 0.0
Nodes (4): extractFileNameFromUrl(), Public Storage URL, Signed Storage URL, toDisplayUrl()

### Community 5 - "Community 5"
Cohesion: 0.0
Nodes (4): 1767906627699-mango.jpeg, 1768070524840-Banana-Single.jpg, 1768896156154-landingPage -1.jpg, Product Images

### Community 6 - "Community 6"
Cohesion: 0.0
Nodes (3): AgentModule, AppModule, ProductModule

### Community 7 - "Community 7"
Cohesion: 0.0
Nodes (2): AgentEntity, ProductEntity

### Community 8 - "Community 8"
Cohesion: 0.0
Nodes (2): ProductController, ProductService

### Community 9 - "Community 9"
Cohesion: 0.0
Nodes (2): normalizeFileName(), uploadFile()

### Community 10 - "Community 10"
Cohesion: 0.0
Nodes (2): AgentController, AgentService

### Community 11 - "Community 11"
Cohesion: 0.0
Nodes (1): AgentImageEntity

### Community 12 - "Community 12"
Cohesion: 0.0
Nodes (1): PusherModule

### Community 13 - "Community 13"
Cohesion: 0.0
Nodes (1): PusherService

### Community 14 - "Community 14"
Cohesion: 0.0
Nodes (1): MailerModule

### Community 15 - "Community 15"
Cohesion: 0.0
Nodes (1): MailService

### Community 16 - "Community 16"
Cohesion: 0.0
Nodes (1): JwtModule

## Knowledge Gaps
- **Thin community `Community 7`** (2 nodes): `AgentEntity`, `ProductEntity`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 8`** (2 nodes): `ProductController`, `ProductService`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 9`** (2 nodes): `normalizeFileName()`, `uploadFile()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 10`** (2 nodes): `AgentController`, `AgentService`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 11`** (1 nodes): `AgentImageEntity`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 12`** (1 nodes): `PusherModule`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 13`** (1 nodes): `PusherService`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 14`** (1 nodes): `MailerModule`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 15`** (1 nodes): `MailService`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 16`** (1 nodes): `JwtModule`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.