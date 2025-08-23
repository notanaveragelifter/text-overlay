import { ImageResponse } from '@vercel/og';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Format token supply as a dollar amount
function formatTokenSupply(value) {
  if (!value) return '$0.00';
  const numValue = parseFloat(value);
  return `$${numValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Function to fetch market question from database
async function fetchMarketQuestion(marketId) {
  try {
    console.log('Fetching market data for ID:', marketId);
    const { data, error } = await supabase
      .from('market_allData')
      .select('*')
      .eq('market', marketId)
      .single();
    
    if (error) {
      console.error('Supabase error:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching market question:', error);
    return null;
  }
}

export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  try {
    // Get marketId from query parameter
    const { searchParams } = new URL(req.url);
    const marketId = searchParams.get('marketId');
    
    console.log('API called with marketId:', marketId);
    
    if (!marketId) {
      return new Response('Market ID is required', { status: 400 });
    }
    
    // Default parameters for all elements
    const defaultParams = {
      // Image size defaults
      width: 1200,
      height: 630,
      bgImage: 'https://ellmgkaclgqqszcknhrg.supabase.co/storage/v1/object/public/market-images/markets/ques-temp.png',
      
      // QR code defaults
      qrCodeUrl: 'https://www.pnp.exchange/GU7WV47GFsqe2unApYqZyYrVTG9KejuSLQ4dLFegEGSP',
      qrCodeSize: 152,
      qrCodeX: 1050,
      qrCodeY: 0,
      
      // Overlay image defaults
      overlayImage: 'https://ellmgkaclgqqszcknhrg.supabase.co/storage/v1/object/public/market-images/test_user_123/image-010ddc0c78ae.jpg',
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
    
    // Fetch market data for the given ID
    let marketData = await fetchMarketQuestion(marketId);
    console.log('Market data fetched:', marketData ? 'Success' : 'Failed', marketData);

    if (!marketData) {
      return new Response('Market data not found', { status: 404 });
    }
    
    // Update QR code URL to use the market ID
    defaultParams.qrCodeUrl = `https://www.pnp.exchange/${marketId}`;
    
    // Extract overlay image from extra_data if available
    let extraData = marketData.extra_data;
    
    // Parse extra_data if it's a string (stored as text in the database)
    if (extraData && typeof extraData === 'string') {
      try {
        console.log('Parsing extra_data from string:', extraData);
        extraData = JSON.parse(extraData);
      } catch (error) {
        console.error('Failed to parse extra_data JSON:', error);
        // Continue with original extraData
      }
    }
    
    if (extraData && typeof extraData === 'object') {
      console.log('Extra data found (parsed):', extraData);
      if (extraData.generated_image_url) {
        console.log('Using generated image URL from extra_data:', extraData.generated_image_url);
        defaultParams.overlayImage = extraData.generated_image_url;
      }
    }
    
    // Set up text elements with market data
    const textElements = [
      {
        // Primary question text
        text: marketData.question,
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
        text: `YES ${formatTokenSupply(marketData.yes_token_supply)}`,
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
        text: `NO ${formatTokenSupply(marketData.no_token_supply)}`,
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
        text: '',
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
            background: defaultParams.bgImage ? `url(${defaultParams.bgImage})` : '#000',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative',
          }}
        >
          {/* Semi-transparent overlay */}
          {defaultParams.bgImage && (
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
            {defaultParams.qrCodeUrl && (
              <div
                style={{
                  position: 'absolute',
                  top: `${defaultParams.qrCodeY}px`,
                  left: `${defaultParams.qrCodeX}px`,
                  background: 'white',
                  padding: '10px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 10px rgba(0,0,0,0.5)',
                  zIndex: 10,
                  width: `${defaultParams.qrCodeSize}px`,
                  height: `${defaultParams.qrCodeSize}px`,
                }}
              >
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=${defaultParams.qrCodeSize}x${defaultParams.qrCodeSize}&data=${encodeURIComponent(defaultParams.qrCodeUrl)}`}
                  width={defaultParams.qrCodeSize - 20}
                  height={defaultParams.qrCodeSize - 20}
                  alt="QR Code"
                  style={{ maxWidth: '100%', maxHeight: '100%' }}
                />
              </div>
            )}
            
            {/* Overlay Image */}
            {defaultParams.overlayImage && (
              <div
                style={{
                  position: 'absolute',
                  top: `${defaultParams.overlayImageY}px`,
                  left: `${defaultParams.overlayImageX}px`,
                  width: `${defaultParams.overlayImageSize}px`,
                  height: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 9,
                }}
              >
                <img 
                  src={defaultParams.overlayImage}
                  width={defaultParams.overlayImageSize}
                  alt="Overlay Image"
                  style={{ 
                    maxWidth: '100%', 
                    maxHeight: '100%',
                    borderRadius: '50%' 
                  }}
                />
              </div>
            )}
          </div>
        </div>
      ),
      {
        width: defaultParams.width,
        height: defaultParams.height,
      },
    );
    
  } catch (error) {
    console.error('Error generating image:', error);
    return new Response(`Failed to generate image: ${error.message}`, {
      status: 500,
    });
  }
}
