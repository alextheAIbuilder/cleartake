#!/usr/bin/env python3
import sys, re, json

def extract_video_id(url):
    patterns = [r'(?:v=|youtu\.be/)([a-zA-Z0-9_-]{11})', r'^([a-zA-Z0-9_-]{11})$']
    for p in patterns:
        m = re.search(p, url)
        if m: return m.group(1)
    return url

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No video ID"})); sys.exit(1)
    video_id = extract_video_id(sys.argv[1])
    from youtube_transcript_api import YouTubeTranscriptApi
    api = YouTubeTranscriptApi()
    try:
        transcript = api.fetch(video_id)
    except:
        try:
            transcript = api.fetch(video_id, languages=['hi', 'en', 'en-US', 'en-GB', 'es', 'fr', 'de'])
        except Exception as e:
            print(json.dumps({"error": str(e)})); sys.exit(1)
    text = "\n".join(entry.text for entry in transcript)
    print(json.dumps({"transcript": text, "video_id": video_id}))

if __name__ == "__main__":
    main()
