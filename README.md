# Text Overlay App

A Next.js application that dynamically generates images with multiple text overlays. Built with Vercel OG.

## Features

- Add up to three text overlays to an image
- Customize font size, color, and position for each text element
- Support for background images or solid background colors
- Interactive UI for precise text positioning
- Canva-like text positioning (top/center/bottom, left/center/right)
- Fine-tune text position with arrow controls

## Technologies Used

- Next.js
- React
- Vercel OG (@vercel/og) for dynamic image generation
- CSS-in-JS for styling

## Getting Started

1. Clone this repository
2. Install dependencies with `npm install`
3. Run the development server with `npm run dev`
4. Access the application at `http://localhost:3000`

## API Usage

The API endpoint accepts parameters for multiple text overlays, background settings, and dimensions:

```
/api/text-overlay?
width=1200&
height=630&
bgImage=YOUR_IMAGE_URL&
text1=First Text&
fontSize1=35&
textColor1=#ffffff&
textPosition1=center&
textAlign1=center&
x1=-300&
y1=-170&
text2=Second Text&
fontSize2=25&
textColor2=#ffffff&
...
```

## License

MIT
