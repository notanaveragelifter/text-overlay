import { ImageResponse } from '@vercel/og';
import * as QRCode from 'qrcode';
import { useState } from 'react';

export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Get common parameters from the URL
    const bgColor = searchParams.get('bgColor') || '#111827';
    const bgImage = searchParams.get('bgImage') || '';
    const width = parseInt(searchParams.get('width') || '1200');
    const height = parseInt(searchParams.get('height') || '630');
    const qrCodeUrl = searchParams.get('qrCodeUrl') || '';
    const qrCodeSize = parseInt(searchParams.get('qrCodeSize') || '100');
    const qrCodeX = parseInt(searchParams.get('qrCodeX') || '50');
    const qrCodeY = parseInt(searchParams.get('qrCodeY') || '50');
    
    // Get overlay image parameters
    const overlayImage = searchParams.get('overlayImage') || '';
    const overlayImageSize = parseInt(searchParams.get('overlayImageSize') || '200');
    const overlayImageX = parseInt(searchParams.get('overlayImageX') || '0');
    const overlayImageY = parseInt(searchParams.get('overlayImageY') || '0');
    
    // Get parameters for all four text elements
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
      },
      {
        text: searchParams.get('text4') || '',
        fontSize: searchParams.get('fontSize4') || '35',
        textColor: searchParams.get('textColor4') || 'white',
        fontWeight: searchParams.get('fontWeight4') || 'normal',
        textPosition: searchParams.get('textPosition4') || 'bottom',
        textAlign: searchParams.get('textAlign4') || 'right',
        xPosition: parseInt(searchParams.get('x4') || '0'),
        yPosition: parseInt(searchParams.get('y4') || '0')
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
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: bgImage ? `url(${bgImage})` : bgColor,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative',
          }}
        >
          {/* Semi-transparent overlay */}
          {bgImage && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                display: 'flex',
              }}
            />
          )}
          
          {/* Container for all text elements */}
          <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex' }}>
            {/* Render each text element if it has content */}
            {textElements.map((element, index) => {
              if (!element.text) return null;
              
              const basePosition = getBasePosition(element.textPosition, element.textAlign);
              
              return (
                <div 
                  key={`text-${index + 1}`}
                  style={{ 
                    position: 'absolute', 
                    display: 'flex',
                    justifyContent: 'center',
                    maxWidth: '80%',
                    padding: '15px',
                    textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                    lineHeight: 1.2,
                    fontSize: `${element.fontSize}px`,
                    fontWeight: element.fontWeight,
                    color: element.textColor,
                    transform: `translate(${element.xPosition}px, ${element.yPosition}px)`,
                    left: basePosition.left,
                    top: basePosition.top,
                    textAlign: basePosition.textAlign,
                  }}
                >
                  {element.text}
                </div>
              );
            })}

            {/* QR Code */}
            {qrCodeUrl && (
              <div
                style={{
                  position: 'absolute',
                  top: `${qrCodeY}px`,
                  left: `${qrCodeX}px`,
                  background: 'white',
                  padding: '10px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 10px rgba(0,0,0,0.5)',
                  zIndex: 10,
                  width: `${qrCodeSize}px`,
                  height: `${qrCodeSize}px`,
                }}
              >
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=${qrCodeSize}x${qrCodeSize}&data=${encodeURIComponent(qrCodeUrl)}`}
                  width={qrCodeSize - 20}
                  height={qrCodeSize - 20}
                  alt="QR Code"
                  style={{ maxWidth: '100%', maxHeight: '100%' }}
                />
              </div>
            )}
            
            {/* Overlay Image */}
            {overlayImage && (
              <div
                style={{
                  position: 'absolute',
                  top: `${overlayImageY}px`,
                  left: `${overlayImageX}px`,
                  width: `${overlayImageSize}px`,
                  height: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 9,
                }}
              >
                <img 
                  src={overlayImage}
                  width={overlayImageSize}
                  alt="Overlay Image"
                  style={{ maxWidth: '100%', maxHeight: '100%' }}
                />
              </div>
            )}
          </div>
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
