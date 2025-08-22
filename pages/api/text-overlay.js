import { ImageResponse } from '@vercel/og';

export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Get common parameters from the URL
    const bgColor = searchParams.get('bgColor') || 'black';
    const bgImage = searchParams.get('bgImage') || '';
    const width = parseInt(searchParams.get('width') || '1200');
    const height = parseInt(searchParams.get('height') || '630');
    
    // Get parameters for all three text elements
    const textElements = [
      {
        text: searchParams.get('text1') || 'Default Text 1',
        fontSize: searchParams.get('fontSize1') || '60',
        textColor: searchParams.get('textColor1') || 'white',
        fontWeight: searchParams.get('fontWeight1') || 'bold',
        textPosition: searchParams.get('textPosition1') || 'center',
        textAlign: searchParams.get('textAlign1') || 'center',
        xPosition: parseInt(searchParams.get('x1') || '0'),
        yPosition: parseInt(searchParams.get('y1') || '0')
      },
      {
        text: searchParams.get('text2') || '',
        fontSize: searchParams.get('fontSize2') || '40',
        textColor: searchParams.get('textColor2') || 'white',
        fontWeight: searchParams.get('fontWeight2') || 'bold',
        textPosition: searchParams.get('textPosition2') || 'bottom',
        textAlign: searchParams.get('textAlign2') || 'center',
        xPosition: parseInt(searchParams.get('x2') || '0'),
        yPosition: parseInt(searchParams.get('y2') || '0')
      },
      {
        text: searchParams.get('text3') || '',
        fontSize: searchParams.get('fontSize3') || '30',
        textColor: searchParams.get('textColor3') || 'white',
        fontWeight: searchParams.get('fontWeight3') || 'normal',
        textPosition: searchParams.get('textPosition3') || 'top',
        textAlign: searchParams.get('textAlign3') || 'center',
        xPosition: parseInt(searchParams.get('x3') || '0'),
        yPosition: parseInt(searchParams.get('y3') || '0')
      }
    ];

    // Helper function to determine base positioning for text elements
    const getBasePosition = (position, align) => {
      // Vertical position
      let top;
      switch(position) {
        case 'top':
          top = '10%';
          break;
        case 'bottom':
          top = '70%';
          break;
        case 'center':
        default:
          top = '50%';
          break;
      }
      
      // Horizontal position
      let left;
      switch(align) {
        case 'left':
          left = '10%';
          break;
        case 'right':
          left = '70%';
          break;
        case 'center':
        default:
          left = '50%';
          break;
      }
      
      // Text alignment
      const textAlign = align;
      
      return { top, left, textAlign };
    };

    // Use ImageResponse to generate image
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            background: bgImage ? `url(${bgImage})` : bgColor,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative'
          }}
        >
          {/* Add a semi-transparent overlay for better text readability */}
          {bgImage && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                zIndex: 1
              }}
            />
          )}
          
          {/* Render each text element if it has content */}
          {textElements.map((element, index) => {
            if (!element.text) return null;
            
            const basePosition = getBasePosition(element.textPosition, element.textAlign);
            
            return (
              <div 
                key={`text-${index + 1}`}
                style={{ 
                  position: 'absolute', 
                  zIndex: 2,
                  maxWidth: '80%',
                  padding: '15px',
                  borderRadius: '4px',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                  lineHeight: 1.2,
                  fontSize: `${element.fontSize}px`,
                  fontWeight: element.fontWeight,
                  color: element.textColor,
                  transform: `translate(${element.xPosition}px, ${element.yPosition}px)`,
                  left: basePosition.left,
                  top: basePosition.top,
                  textAlign: basePosition.textAlign,
                  transformOrigin: 'center'
                }}
              >
                {element.text}
              </div>
            );
          })}
        </div>
      ),
      {
        width,
        height,
      }
    );
  } catch (error) {
    console.error(error);
    return new Response('Failed to generate image', { status: 500 });
  }
}
