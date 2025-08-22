import React, { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Home() {
  // Common image settings
  const [bgColor, setBgColor] = useState('#000000');
  const [bgImage, setBgImage] = useState('https://ellmgkaclgqqszcknhrg.supabase.co/storage/v1/object/public/market-images/markets/ques-temp.png');
  const [width, setWidth] = useState('1200');
  const [height, setHeight] = useState('630');
  const [activeTab, setActiveTab] = useState(0);
  
  // New overlay image settings
  const [overlayImage, setOverlayImage] = useState('https://ellmgkaclgqqszcknhrg.supabase.co/storage/v1/object/public/market-images/test_user_123/image-010ddc0c78ae.jpg');
  const [overlayImageSize, setOverlayImageSize] = useState(152);
  const [overlayImagePosition, setOverlayImagePosition] = useState({ x: 180, y: 140 });
  
  // Text settings for all three overlays
  const [textSettings, setTextSettings] = useState([
    {
      text: 'Will Bitcoin reach $50k by the end of 2025?',
      fontSize: '35',
      textColor: '#ffffff',
      textPosition: 'center',
      textAlign: 'center',
      xPosition: -230,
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
    updateImageUrl();
  }, []);

  const updateImageUrl = () => {
    const params = new URLSearchParams();
    
    // Add common parameters
    params.append('width', width);
    params.append('height', height);
    if (bgImage) {
      params.append('bgImage', bgImage);
    } else {
      params.append('bgColor', bgColor);
    }
    
    // Add QR code parameters (always included since URL is hardcoded)
    params.append('qrCodeUrl', qrCodeUrl);
    params.append('qrCodeSize', qrCodeSize);
    params.append('qrCodeX', qrCodePosition.x);
    params.append('qrCodeY', qrCodePosition.y);
    
    // Add overlay image parameters
    if (showOverlayImage && overlayImage) {
      params.append('overlayImage', overlayImage);
      params.append('overlayImageSize', overlayImageSize);
      params.append('overlayImageX', overlayImagePosition.x);
      params.append('overlayImageY', overlayImagePosition.y);
    }
    
    // Add parameters for each text element
    textSettings.forEach((settings, index) => {
      const num = index + 1;
      if (settings.text) {
        params.append(`text${num}`, settings.text);
        params.append(`fontSize${num}`, settings.fontSize);
        params.append(`textColor${num}`, settings.textColor);
        params.append(`textPosition${num}`, settings.textPosition);
        params.append(`textAlign${num}`, settings.textAlign);
        params.append(`x${num}`, settings.xPosition);
        params.append(`y${num}`, settings.yPosition);
      }
    });
    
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
          
          <button 
            onClick={updateImageUrl} 
            style={{ padding: '10px 20px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
          >
            Generate Image
          </button>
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
