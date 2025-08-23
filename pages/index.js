import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { getRandomMarketQuestion, formatTokenSupply } from '../utils/supabaseClient';

export default function Home() {
  // Common image settings
  const [bgColor, setBgColor] = useState('#000000');
  const [bgImage, setBgImage] = useState('https://ellmgkaclgqqszcknhrg.supabase.co/storage/v1/object/public/market-images/markets/ques-temp.png');
  const [width, setWidth] = useState('1200');
  const [height, setHeight] = useState('630');
  const [activeTab, setActiveTab] = useState(0);
  
  // State for market data from Supabase
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // New overlay image settings
  const [overlayImage, setOverlayImage] = useState('');
  const [overlayImageSize, setOverlayImageSize] = useState(152);
  const [overlayImagePosition, setOverlayImagePosition] = useState({ x: 180, y: 140 });
  
  // Text settings for all three overlays
  const [textSettings, setTextSettings] = useState([
    {
      text: 'Loading question from database...',
      fontSize: '25',
      textColor: '#ffffff',
      textPosition: 'center',
      textAlign: 'center',
      xPosition: -290,
      yPosition: -170
    },
    {
      text: 'YES $0.15',
      fontSize: '25',
      textColor: '#ffffff',
      textPosition: 'bottom',
      textAlign: 'center',
      xPosition: -260,
      yPosition: -100
    },
    {
      text: 'NO $0.15',
      fontSize: '24',
      textColor: '#ffffff',
      textPosition: 'bottom',
      textAlign: 'center',
      xPosition: 150,
      yPosition: -100
    },
    {
      text: '',
      fontSize: '35',
      textColor: '#ffffff',
      textPosition: 'bottom',
      textAlign: 'right',
      xPosition: 0,
      yPosition: 0
    }
  ]);
  
  const [imageUrl, setImageUrl] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('https://www.pnp.exchange/GU7WV47GFsqe2unApYqZyYrVTG9KejuSLQ4dLFegEGSP');
  const [qrCodeSize, setQrCodeSize] = useState(152);
  const [qrCodePosition, setQrCodePosition] = useState({ x: 1050, y: 0 });
  const [showOverlayImage, setShowOverlayImage] = useState(true);

  useEffect(() => {
    // Fetch random market question when component mounts
    const fetchMarketQuestion = async () => {
      setLoading(true);
      try {
        const question = await getRandomMarketQuestion();
        if (question) {
          console.log('Fetched market data:', question);
          console.log('Market ID:', question.market);
          
          // Update text settings with the fetched question
          const updatedSettings = [...textSettings];
          updatedSettings[0].text = question.question;
          updatedSettings[1].text = `YES ${formatTokenSupply(question.yes_token_supply)}`;
          updatedSettings[2].text = `NO ${formatTokenSupply(question.no_token_supply)}`;
          
          // Update QR code URL to use the same market ID
          const newQrCodeUrl = `https://www.pnp.exchange/${question.market}`;
          console.log('Setting new QR code URL:', newQrCodeUrl);
          setQrCodeUrl(newQrCodeUrl);
          
          // Update overlay image URL from extra_data if available
          let extraData = question.extra_data;
          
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
            
            // Update overlay image URL
            if (extraData.generated_image_url) {
              console.log('Setting overlay image from extra_data:', extraData.generated_image_url);
              setOverlayImage(extraData.generated_image_url);
            }
          }
          
          // Set state and then update the URL immediately after
          setTextSettings(updatedSettings);
          setMarketData(question);
          
          // Generate the image URL directly
          const newUrl = `/api/text-over?marketId=${question.market}`;
          console.log('Setting new URL:', newUrl);
          setImageUrl(newUrl);
        }
      } catch (error) {
        console.error('Error fetching market question:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMarketQuestion();
  }, []);

  const updateImageUrl = () => {
    // Use the simplest possible URL format with text-over endpoint
    if (marketData && marketData.market) {
      // Update QR code URL to use the same market ID
      setQrCodeUrl(`https://www.pnp.exchange/${marketData.market}`);
      
      // Update overlay image URL from extra_data if available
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
        console.log('Extra data found in updateImageUrl (parsed):', extraData);
        
        // Update overlay image URL
        if (extraData.generated_image_url) {
          console.log('Setting overlay image from extra_data:', extraData.generated_image_url);
          setOverlayImage(extraData.generated_image_url);
        }
      }
      
      // Just pass the marketId parameter to text-over endpoint
      setImageUrl(`/api/text-over?marketId=${marketData.market}`);
      return;
    }
    
    // Fallback to the original API with query params if no market data
    const params = new URLSearchParams();
    
    params.append('width', width);
    params.append('height', height);
    if (bgImage) {
      params.append('bgImage', bgImage);
    } else {
      params.append('bgColor', bgColor);
    }
    
    params.append('qrCodeUrl', qrCodeUrl);
    
    if (showOverlayImage && overlayImage) {
      params.append('overlayImage', overlayImage);
    }
    
    setImageUrl(`/api/text-overlay?${params.toString()}`)
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <Head>
        <title>Text Overlay Generator</title>
      </Head>

      <h1>Text Overlay Image Generator</h1>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
        <div style={{ width: '45%' }}>
          <h2>Text Overlay Settings</h2>
          
          {/* Tabs for Text and QR Code */}
          <div style={{ display: 'flex', marginBottom: '20px', borderBottom: '1px solid #ddd' }}>
            {textSettings.map((_, index) => (
              <button
                key={`tab-${index}`}
                onClick={() => setActiveTab(index)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: activeTab === index ? '#f0f0f0' : 'transparent',
                  border: 'none',
                  borderBottom: activeTab === index ? '2px solid #0070f3' : 'none',
                  cursor: 'pointer',
                  fontWeight: activeTab === index ? 'bold' : 'normal'
                }}
              >
                Text {index + 1}
              </button>
            ))}
            <button
              key="tab-qr"
              onClick={() => setActiveTab(4)}
              style={{
                padding: '10px 20px',
                backgroundColor: activeTab === 4 ? '#f0f0f0' : 'transparent',
                border: 'none',
                borderBottom: activeTab === 4 ? '2px solid #0070f3' : 'none',
                cursor: 'pointer',
                fontWeight: activeTab === 4 ? 'bold' : 'normal'
              }}
            >
              QR Code
            </button>
            <button
              key="tab-overlay"
              onClick={() => setActiveTab(5)}
              style={{
                padding: '10px 20px',
                backgroundColor: activeTab === 5 ? '#f0f0f0' : 'transparent',
                border: 'none',
                borderBottom: activeTab === 5 ? '2px solid #0070f3' : 'none',
                cursor: 'pointer',
                fontWeight: activeTab === 5 ? 'bold' : 'normal'
              }}
            >
              Overlay Image
            </button>
          </div>
          
          {activeTab < 4 ? (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Text:</label>
              <input 
                type="text" 
                value={textSettings[activeTab].text} 
                onChange={(e) => {
                  const newTextSettings = [...textSettings];
                  newTextSettings[activeTab].text = e.target.value;
                  setTextSettings(newTextSettings);
                }} 
                style={{ width: '100%', padding: '8px' }}
              />
              {activeTab === 0 && loading && <div style={{ marginTop: '5px', fontSize: '14px', color: '#666' }}>Loading market question...</div>}
              {activeTab === 0 && marketData && <div style={{ marginTop: '5px', fontSize: '14px', color: '#666' }}>Market ID: {marketData.market}</div>}
            </div>
          ) : (
            activeTab === 4 ? (
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>QR Code URL:</label>
                <input 
                  type="text" 
                  value={qrCodeUrl} 
                  onChange={(e) => setQrCodeUrl(e.target.value)} 
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
            ) : (
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Overlay Image URL:</label>
                <input 
                  type="text" 
                  value={overlayImage} 
                  onChange={(e) => setOverlayImage(e.target.value)} 
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
            )
          )}
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>{activeTab < 4 ? 'Font Size (px):' : activeTab === 4 ? 'QR Code Size (px):' : 'Overlay Image Size (px):'}</label>
            <input 
              type="number" 
              value={activeTab < 4 ? textSettings[activeTab].fontSize : activeTab === 4 ? qrCodeSize : overlayImageSize} 
              onChange={(e) => {
                if (activeTab < 4) {
                  const newTextSettings = [...textSettings];
                  newTextSettings[activeTab].fontSize = e.target.value;
                  setTextSettings(newTextSettings);
                  updateImageUrl();
                } else if (activeTab === 4) {
                  setQrCodeSize(parseInt(e.target.value) || 200);
                  updateImageUrl();
                } else {
                  setOverlayImageSize(parseInt(e.target.value) || 200);
                  updateImageUrl();
                }
              }} 
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          
          {activeTab < 4 && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Text Color:</label>
              <input 
                type="color" 
                value={textSettings[activeTab].textColor} 
                onChange={(e) => {
                  const newTextSettings = [...textSettings];
                  newTextSettings[activeTab].textColor = e.target.value;
                  setTextSettings(newTextSettings);
                  updateImageUrl();
                }}
                style={{ width: '50px', height: '30px' }}
              />
            </div>
          )}
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Background Color:</label>
            <input 
              type="color" 
              value={bgColor} 
              onChange={(e) => setBgColor(e.target.value)} 
              style={{ width: '50px', height: '30px' }}
            />
            <small style={{ display: 'block', marginTop: '5px' }}>
              Only used when no background image is provided
            </small>
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Background Image URL:</label>
            <input 
              type="text" 
              value={bgImage} 
              onChange={(e) => setBgImage(e.target.value)} 
              style={{ width: '100%', padding: '8px' }}
              placeholder="Enter image URL"
            />
            <small style={{ display: 'block', marginTop: '5px' }}>
              Leave empty to use background color instead
            </small>
          </div>
          
          {activeTab < 4 && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Text Position:</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <label>
                  <input
                    type="radio"
                    value="top"
                    checked={textSettings[activeTab].textPosition === 'top'}
                    onChange={() => {
                      const newTextSettings = [...textSettings];
                      newTextSettings[activeTab].textPosition = 'top';
                      setTextSettings(newTextSettings);
                      updateImageUrl();
                    }}
                  />
                  Top
                </label>
                <label>
                  <input
                    type="radio"
                    value="center"
                    checked={textSettings[activeTab].textPosition === 'center'}
                    onChange={() => {
                      const newTextSettings = [...textSettings];
                      newTextSettings[activeTab].textPosition = 'center';
                      setTextSettings(newTextSettings);
                      updateImageUrl();
                    }}
                  />
                  Center
                </label>
                <label>
                  <input
                    type="radio"
                    value="bottom"
                    checked={textSettings[activeTab].textPosition === 'bottom'}
                    onChange={() => {
                      const newTextSettings = [...textSettings];
                      newTextSettings[activeTab].textPosition = 'bottom';
                      setTextSettings(newTextSettings);
                      updateImageUrl();
                    }}
                  />
                  Bottom
                </label>
              </div>
            </div>
          )}
          
          {activeTab < 4 && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Text Alignment:</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <label>
                  <input
                    type="radio"
                    value="left"
                    checked={textSettings[activeTab].textAlign === 'left'}
                    onChange={() => {
                      const newTextSettings = [...textSettings];
                      newTextSettings[activeTab].textAlign = 'left';
                      setTextSettings(newTextSettings);
                      updateImageUrl();
                    }}
                  />
                  Left
                </label>
                <label>
                  <input
                    type="radio"
                    value="center"
                    checked={textSettings[activeTab].textAlign === 'center'}
                    onChange={() => {
                      const newTextSettings = [...textSettings];
                      newTextSettings[activeTab].textAlign = 'center';
                      setTextSettings(newTextSettings);
                      updateImageUrl();
                    }}
                  />
                  Center
                </label>
                <label>
                  <input
                    type="radio"
                    value="right"
                    checked={textSettings[activeTab].textAlign === 'right'}
                    onChange={() => {
                      const newTextSettings = [...textSettings];
                      newTextSettings[activeTab].textAlign = 'right';
                      setTextSettings(newTextSettings);
                      updateImageUrl();
                    }}
                  />
                  Right
                </label>
              </div>
            </div>
          )}
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>
              {activeTab < 4 ? 'Fine-tune Text Position:' : activeTab === 4 ? 'Fine-tune QR Code Position:' : 'Fine-tune Overlay Image Position:'}
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
              {/* Up arrow */}
              <button 
                onClick={() => {
                  if (activeTab < 4) {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].yPosition -= 10;
                    setTextSettings(newTextSettings);
                  } else if (activeTab === 4) {
                    setQrCodePosition(prev => ({ ...prev, y: prev.y - 10 }));
                  } else {
                    setOverlayImagePosition(prev => ({ ...prev, y: prev.y - 10 }));
                  }
                  updateImageUrl();
                }}
                style={{
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontSize: '20px',
                  cursor: 'pointer'
                }}
              >
                ↑
              </button>
              
              {/* Left-Right arrows */}
              <div style={{ display: 'flex', gap: '5px' }}>
                <button 
                  onClick={() => {
                    if (activeTab < 4) {
                      const newTextSettings = [...textSettings];
                      newTextSettings[activeTab].xPosition -= 10;
                      setTextSettings(newTextSettings);
                    } else if (activeTab === 4) {
                      setQrCodePosition(prev => ({ ...prev, x: prev.x - 10 }));
                    } else {
                      setOverlayImagePosition(prev => ({ ...prev, x: prev.x - 10 }));
                    }
                    updateImageUrl();
                  }}
                  style={{
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontSize: '20px',
                    cursor: 'pointer'
                  }}
                >
                  ←
                </button>
                <button 
                  onClick={() => {
                    if (activeTab < 4) {
                      const newTextSettings = [...textSettings];
                      newTextSettings[activeTab].xPosition += 10;
                      setTextSettings(newTextSettings);
                    } else if (activeTab === 4) {
                      setQrCodePosition(prev => ({ ...prev, x: prev.x + 10 }));
                    } else {
                      setOverlayImagePosition(prev => ({ ...prev, x: prev.x + 10 }));
                    }
                    updateImageUrl();
                  }}
                  style={{
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontSize: '20px',
                    cursor: 'pointer'
                  }}
                >
                  →
                </button>
              </div>
              
              {/* Down arrow */}
              <button 
                onClick={() => {
                  if (activeTab < 4) {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].yPosition += 10;
                    setTextSettings(newTextSettings);
                  } else if (activeTab === 4) {
                    setQrCodePosition(prev => ({ ...prev, y: prev.y + 10 }));
                  } else {
                    setOverlayImagePosition(prev => ({ ...prev, y: prev.y + 10 }));
                  }
                  updateImageUrl();
                }}
                style={{
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontSize: '20px',
                  cursor: 'pointer'
                }}
              >
                ↓
              </button>
              
              {/* Current position display */}
              <div style={{ marginTop: '5px', fontSize: '14px' }}>
                X: {activeTab < 4 ? textSettings[activeTab].xPosition : activeTab === 4 ? qrCodePosition.x : overlayImagePosition.x}, 
                Y: {activeTab < 4 ? textSettings[activeTab].yPosition : activeTab === 4 ? qrCodePosition.y : overlayImagePosition.y}
              </div>
              
              {/* Reset position button */}
              <button 
                onClick={() => {
                  if (activeTab < 4) {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].xPosition = 0;
                    newTextSettings[activeTab].yPosition = 0;
                    setTextSettings(newTextSettings);
                  } else if (activeTab === 4) {
                    setQrCodePosition({ x: 0, y: 0 });
                    setQrCodeSize(152);
                  } else {
                    setOverlayImagePosition({ x: 0, y: 0 });
                    setOverlayImageSize(200);
                  }
                  updateImageUrl();
                }}
                style={{
                  marginTop: '10px',
                  padding: '5px 10px'
                }}
              >
                Reset Position
              </button>
            </div>
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Width (px):</label>
            <input 
              type="number" 
              value={width} 
              onChange={(e) => setWidth(e.target.value)} 
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Height (px):</label>
            <input 
              type="number" 
              value={height} 
              onChange={(e) => setHeight(e.target.value)} 
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              onClick={updateImageUrl} 
              style={{ padding: '10px 20px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
            >
              Generate Image
            </button>
            <button
              onClick={async () => {
                setLoading(true);
                try {
                  const question = await getRandomMarketQuestion();
                  if (question) {
                    console.log('Fetched new market data:', question);
                    console.log('Market ID:', question.market);
                    
                    // Update text settings with the fetched question
                    const updatedSettings = [...textSettings];
                    updatedSettings[0].text = question.question;
                    updatedSettings[1].text = `YES ${formatTokenSupply(question.yes_token_supply)}`;
                    updatedSettings[2].text = `NO ${formatTokenSupply(question.no_token_supply)}`;
                    
                    // Update QR code URL to use the same market ID
                    const newQrCodeUrl = `https://www.pnp.exchange/${question.market}`;
                    console.log('Setting new QR code URL:', newQrCodeUrl);
                    setQrCodeUrl(newQrCodeUrl);
                    
                    // Update overlay image URL from extra_data if available
                    let extraData = question.extra_data;
                    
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
                      
                      // Update overlay image URL
                      if (extraData.generated_image_url) {
                        console.log('Setting overlay image from extra_data:', extraData.generated_image_url);
                        setOverlayImage(extraData.generated_image_url);
                      }
                    }
                    
                    // Set state and then update the URL immediately after
                    setTextSettings(updatedSettings);
                    setMarketData(question);
                    
                    // Generate the image URL directly
                    const newUrl = `/api/text-over?marketId=${question.market}`;
                    console.log('Setting new URL:', newUrl);
                    setImageUrl(newUrl);
                  }
                } catch (error) {
                  console.error('Error fetching market question:', error);
                } finally {
                  setLoading(false);
                }
              }}
              style={{ padding: '10px 20px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
            >
              Fetch New Question
            </button>
          </div>
        </div>
        
        <div>
          <h2>Generated Image</h2>
          {imageUrl && (
            <div>
              <div style={{ border: '1px solid #ddd', marginBottom: '10px' }}>
                <img src={imageUrl} alt="Generated text overlay" style={{ maxWidth: '100%' }} />
              </div>
              <p>Image URL: <a href={imageUrl} target="_blank" rel="noopener noreferrer">{imageUrl}</a></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
