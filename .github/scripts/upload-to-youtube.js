name: Create and Upload Joke Video

on:
  repository_dispatch:
    types: [create-video]
  workflow_dispatch:
    inputs:
      joke_text:
        description: 'متن جوک'
        required: true
      topic:
        description: 'موضوع برای انتخاب تصویر'
        required: true
        default: 'funny'

jobs:
  create-and-upload-video:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Install FFmpeg
        run: |
          sudo apt-get update
          sudo apt-get install -y ffmpeg imagemagick fonts-noto
      
      - name: Install dependencies
        run: |
          npm install canvas gifencoder axios googleapis
      
      - name: Download Persian font
        run: |
          wget https://github.com/rastikerdar/vazirmatn/releases/download/v33.003/Vazirmatn-font-face.zip
          unzip Vazirmatn-font-face.zip -d /tmp/fonts
          sudo mkdir -p /usr/share/fonts/truetype/vazirmatn
          sudo cp /tmp/fonts/*.ttf /usr/share/fonts/truetype/vazirmatn/ || true
          sudo fc-cache -f -v
      
      - name: Create video with FFmpeg
        env:
          JOKE_TEXT: ${{ github.event.client_payload.joke_text || github.event.inputs.joke_text }}
          TOPIC: ${{ github.event.client_payload.topic || github.event.inputs.topic }}
        run: |
          node .github/scripts/create-video.js
      
      - name: Upload to YouTube
        env:
          YOUTUBE_CLIENT_ID: ${{ secrets.YOUTUBE_CLIENT_ID }}
          YOUTUBE_CLIENT_SECRET: ${{ secrets.YOUTUBE_CLIENT_SECRET }}
          YOUTUBE_REFRESH_TOKEN: ${{ secrets.YOUTUBE_REFRESH_TOKEN }}
          JOKE_TEXT: ${{ github.event.client_payload.joke_text || github.event.inputs.joke_text }}
        run: |
          node .github/scripts/upload-to-youtube.js
      
      - name: Upload video artifact (backup)
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: joke-video-${{ github.run_id }}
          path: |
            output/video.mp4
            output/upload-result.json
            output/upload-error.json
          retention-days: 7
