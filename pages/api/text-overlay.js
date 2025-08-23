import { ImageResponse } from '@vercel/og';
import * as QRCode from 'qrcode';
import { createClient } from '@supabase/supabase-js';

// Initialize the Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create a single supabase client for interacting with the database
const supabase = createClient(supabaseUrl, supabaseKey);

// Function to format token supply values for display
function formatTokenSupply(supply) {
  return `$${(parseFloat(supply) / 100).toFixed(2)}`;
}

// Function to fetch a market question directly
async function fetchMarketQuestion(marketId = null) {
  try {
    let query = supabase.from('market_allData').select('market, question, yes_token_supply, no_token_supply');
    
    if (marketId) {
      query = query.eq('market', marketId);
    } else {
      query = query.order('created_at', { ascending: false }).limit(1);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching market question:', error);
      return null;
    }
    
    if (data && data.length > 0) {
      return data[0];
    }
    
    return null;
  } catch (error) {
    console.error('Error in fetchMarketQuestion:', error);
    return null;
  }
}

export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Get common parameters
    const width = parseInt(searchParams.get('width') || '1200');
    const height = parseInt(searchParams.get('height') || '630');
    const bgColor = searchParams.get('bgColor') || '#000000';
    const bgImage = searchParams.get('bgImage') || '';
    
    // Default parameters for all elements
    const defaultParams = {
      // QR code defaults
      qrCodeSize: 152,
      qrCodeX: 1050,
      qrCodeY: 0,
      
      // Overlay image defaults
      overlayImageSize: 152,
      overlayImageX: 180,
      overlayImageY: 140,
      
      // Text element defaults
      text1: {
        fontSize: '35',
        textColor: '#ffffff',
        textPosition: 'center',
        textAlign: 'center',
        xPosition: -230,
        yPosition: -170
      },
      text2: {
        fontSize: '25',
        textColor: '#ffffff',
        textPosition: 'bottom',
        textAlign: 'center',
        xPosition: -260,
        yPosition: -100
      },
      text3: {
        fontSize: '24',
        textColor: '#ffffff',
        textPosition: 'bottom',
        textAlign: 'center',
        xPosition: 150,
        yPosition: -100
      },
      text4: {
        fontSize: '35',
        textColor: '#ffffff',
        textPosition: 'bottom',
        textAlign: 'right',
        xPosition: 0,
        yPosition: 0
      }
    };
    
    // Get QR code parameters
    const qrCodeUrl = searchParams.get('qrCodeUrl') || 'https://www.example.com';
    const qrCodeSize = defaultParams.qrCodeSize;
    const qrCodeX = defaultParams.qrCodeX;
    const qrCodeY = defaultParams.qrCodeY;
    
    // Get overlay image parameters
    const overlayImage = searchParams.get('overlayImage') || '';
    const overlayImageSize = defaultParams.overlayImageSize;
    const overlayImageX = defaultParams.overlayImageX;
    const overlayImageY = defaultParams.overlayImageY;
    
    // Check for direct market ID to fetch question from database
    const marketId = searchParams.get('marketId');
    console.log('API received marketId:', marketId);
    
    // Fetch market data directly if marketId is provided
    let marketData = null;
    if (marketId) {
      console.log('Attempting to fetch market data for ID:', marketId);
      marketData = await fetchMarketQuestion(marketId);
      console.log('Market data fetched:', marketData ? 'Success' : 'Failed', marketData);
    } else {
      console.log('No marketId provided, using URL parameters for text');
    }
    
    // Get parameters for all four text elements
    const textElements = [
      {
        // Primary question text
        text: marketData ? marketData.question : (searchParams.get('text1') || 'Default Text 1'),
        fontSize: defaultParams.text1.fontSize,
        textColor: defaultParams.text1.textColor,
        fontWeight: 'bold',
        textPosition: defaultParams.text1.textPosition,
        textAlign: defaultParams.text1.textAlign,
        xPosition: defaultParams.text1.xPosition,
        yPosition: defaultParams.text1.yPosition
      },
      {
        // YES token supply
        text: marketData ? `YES ${formatTokenSupply(marketData.yes_token_supply)}` : (searchParams.get('text2') || 'YES $0.00'),
        fontSize: defaultParams.text2.fontSize,
        textColor: defaultParams.text2.textColor,
        fontWeight: 'bold',
        textPosition: defaultParams.text2.textPosition,
        textAlign: defaultParams.text2.textAlign,
        xPosition: defaultParams.text2.xPosition,
        yPosition: defaultParams.text2.yPosition
      },
      {
        // NO token supply
        text: marketData ? `NO ${formatTokenSupply(marketData.no_token_supply)}` : (searchParams.get('text3') || 'NO $0.00'),
        fontSize: defaultParams.text3.fontSize,
        textColor: defaultParams.text3.textColor,
        fontWeight: 'bold',
        textPosition: defaultParams.text3.textPosition,
        textAlign: defaultParams.text3.textAlign,
        xPosition: defaultParams.text3.xPosition,
        yPosition: defaultParams.text3.yPosition
      },
      {
        // Optional fourth text element
        text: searchParams.get('text4') || '',
        fontSize: defaultParams.text4.fontSize,
        textColor: defaultParams.text4.textColor,
        fontWeight: 'bold',
        textPosition: defaultParams.text4.textPosition,
        textAlign: defaultParams.text4.textAlign,
        xPosition: defaultParams.text4.xPosition,
        yPosition: defaultParams.text4.yPosition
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
