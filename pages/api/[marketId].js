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
    // Get marketId directly from the path parameter
    const { marketId } = req.query;
    console.log('API called with marketId in path:', marketId);
    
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
      }
    };
    
    // Fetch market data for the given ID
    let marketData = null;
    if (marketId) {
      marketData = await fetchMarketQuestion(marketId);
      console.log('Market data fetched:', marketData ? 'Success' : 'Failed', marketData);
    }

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
          top = '90%';
          break;
        default:
          top = '50%';
      }
      
      // Horizontal position
      let left;
      switch(align) {
        case 'left':
          left = '10%';
          break;
        case 'right':
          left = '90%';
          break;
        default:
          left = '50%';
      }
      
      return { top, left };
    };

    return new ImageResponse(
      (
        <div
          style={{
            position: 'relative',
            width: defaultParams.width,
            height: defaultParams.height,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#000',
            backgroundImage: defaultParams.bgImage ? `url(${defaultParams.bgImage})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          {/* QR code */}
          {defaultParams.qrCodeUrl && (
            <img
              src={defaultParams.qrCodeUrl}
              width={defaultParams.qrCodeSize}
              height={defaultParams.qrCodeSize}
              style={{ 
                position: 'absolute',
                top: defaultParams.qrCodeY,
                right: 0,
                margin: '10px'
              }}
              alt="QR Code"
            />
          )}
          
          {/* Overlay image */}
          {defaultParams.overlayImage && (
            <img
              src={defaultParams.overlayImage}
              width={defaultParams.overlayImageSize}
              height={defaultParams.overlayImageSize}
              style={{ 
                position: 'absolute',
                top: defaultParams.overlayImageY,
                left: defaultParams.overlayImageX,
                borderRadius: '50%'
              }}
              alt="Overlay"
            />
          )}
          
          {/* Text elements */}
          {textElements.map((element, index) => {
            if (!element.text) return null;
            
            const { top, left } = getBasePosition(element.textPosition, element.textAlign);
            
            return (
              <div
                key={index}
                style={{
                  position: 'absolute',
                  top,
                  left,
                  color: element.textColor,
                  fontSize: element.fontSize,
                  fontWeight: element.fontWeight || 'bold',
                  textAlign: element.textAlign,
                  transform: 'translate(-50%, -50%)',
                  maxWidth: '80%',
                  // Apply any custom positioning offsets
                  marginTop: element.yPosition || 0,
                  marginLeft: element.xPosition || 0,
                  textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)'
                }}
              >
                {element.text}
              </div>
            );
          })}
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
